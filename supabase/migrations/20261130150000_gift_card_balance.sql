-- =============================================================================
-- Gift card balance (2026-11-30)
--
-- A gift card used to be single-use: whatever the first order didn't cover was
-- lost. Now it keeps a balance that pays for subscriptions, plan changes, merch
-- and monthly renewals until it runs out or expires. Spending doesn't move the
-- expiry: a card lasts a year from purchase however it is used.
--
-- The first spend ties the card to that account; after that only its owner can
-- spend it, and renewals draw from it automatically. Every spend is a row in
-- gift_card_transactions keyed by the Stripe object it paid for, so a retried
-- webhook can't spend twice.
-- =============================================================================

alter table public.gift_cards add column balance_cents int;

update public.gift_cards
set balance_cents = case when status in ('pending', 'active') then amount_cents else 0 end;

alter table public.gift_cards
  alter column balance_cents set not null,
  add constraint gift_cards_balance_range
    check (balance_cents >= 0 and balance_cents <= amount_cents);

comment on column public.gift_cards.balance_cents is
  'What is left to spend. Starts at amount_cents; status turns used at 0.';

-- Inserts (the purchase function, admin) only set amount_cents.
create function public.gift_cards_default_balance()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.balance_cents is null then
    new.balance_cents := new.amount_cents;
  end if;
  return new;
end;
$$;

create trigger gift_cards_default_balance
  before insert on public.gift_cards
  for each row execute function public.gift_cards_default_balance();

create table public.gift_card_transactions (
  id uuid primary key default gen_random_uuid(),
  gift_card_id uuid not null references public.gift_cards (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  amount_cents int not null check (amount_cents > 0),
  kind text not null check (kind in ('subscription', 'plan_change', 'merch', 'renewal')),
  ref text not null unique,
  created_at timestamptz not null default now()
);

create index gift_card_transactions_gift_card_id_idx on public.gift_card_transactions (gift_card_id);
create index gift_card_transactions_user_id_idx on public.gift_card_transactions (user_id);
create index gift_cards_redeemed_by_user_id_idx on public.gift_cards (redeemed_by_user_id);

alter table public.gift_card_transactions enable row level security;

create policy "gift_card_transactions_select" on public.gift_card_transactions
  for select to authenticated
  using (
    ((((select auth.jwt()) -> 'app_metadata') ->> 'role') = 'admin')
    or user_id = (select auth.uid())
  );

-- The owner's own cards, without the buyer's and recipient's details: the
-- account shows a card's balance even when it was sent to another address,
-- but who bought it and their message stay with the buyer and recipient.
create function public.get_my_gift_cards()
returns table (
  id uuid,
  code text,
  amount_cents int,
  balance_cents int,
  status text,
  expires_at timestamptz,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select g.id, g.code, g.amount_cents, g.balance_cents, g.status, g.expires_at, g.created_at
  from public.gift_cards g
  where g.redeemed_by_user_id = (select auth.uid());
$$;

revoke execute on function public.get_my_gift_cards() from public, anon;
grant execute on function public.get_my_gift_cards() to authenticated;

-- Spends up to p_amount from the card and returns what was spent (0 when the
-- card can't be used). Repeating a p_ref returns the first result unchanged.
-- A live hold means an open checkout already discounted the card, so only the
-- webhook settling that checkout (p_settles_hold) may spend through it; plan
-- changes and renewals wait until the hold is gone.
create function public.spend_gift_card(
  p_code text,
  p_user_id uuid,
  p_amount int,
  p_kind text,
  p_ref text,
  p_settles_hold boolean default false
)
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_card public.gift_cards%rowtype;
  v_spent int;
begin
  select * into v_card from public.gift_cards
  where code = upper(p_code)
  for update;

  -- Checked under the card's lock, so a duplicate delivery running at the
  -- same time waits for the first and then returns its result.
  select t.amount_cents into v_spent
  from public.gift_card_transactions t where t.ref = p_ref;
  if found then
    return v_spent;
  end if;

  if v_card.id is null
     or v_card.status <> 'active'
     or v_card.expires_at <= now()
     or (v_card.redeemed_by_user_id is not null and v_card.redeemed_by_user_id <> p_user_id)
     or (coalesce(v_card.reserved_until > now(), false)
         and not (p_settles_hold and coalesce(v_card.reserved_by = p_user_id, false)))
     or p_amount <= 0 then
    return 0;
  end if;

  v_spent := least(v_card.balance_cents, p_amount);
  if v_spent <= 0 then
    return 0;
  end if;

  update public.gift_cards
  set balance_cents = balance_cents - v_spent,
      status = case when balance_cents - v_spent = 0 then 'used' else 'active' end,
      redeemed_by_user_id = coalesce(redeemed_by_user_id, p_user_id),
      redeemed_at = coalesce(redeemed_at, now()),
      reserved_until = case when p_settles_hold and coalesce(reserved_by = p_user_id, false) then null else reserved_until end,
      reserved_by = case when p_settles_hold and coalesce(reserved_by = p_user_id, false) then null else reserved_by end
  where id = v_card.id;

  insert into public.gift_card_transactions (gift_card_id, user_id, amount_cents, kind, ref)
  values (v_card.id, p_user_id, v_spent, p_kind, p_ref);

  return v_spent;
end;
$$;

-- Gives a spend back when what it paid for failed afterwards.
create function public.refund_gift_card_spend(p_ref text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_tx public.gift_card_transactions%rowtype;
begin
  delete from public.gift_card_transactions where ref = p_ref returning * into v_tx;
  if not found then
    return;
  end if;
  update public.gift_cards
  set balance_cents = balance_cents + v_tx.amount_cents,
      status = 'active'
  where id = v_tx.gift_card_id;
end;
$$;

revoke execute on function public.spend_gift_card(text, uuid, int, text, text, boolean) from public, anon, authenticated;
revoke execute on function public.refund_gift_card_spend(text) from public, anon, authenticated;
revoke execute on function public.gift_cards_default_balance() from public, anon, authenticated;

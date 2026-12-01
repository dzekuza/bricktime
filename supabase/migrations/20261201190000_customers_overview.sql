-- One row per customer email for the admin Customers page: subscribers plus
-- people who only bought merch or a gift card (guests). Guests have no
-- subscribers row, so their email is the only key that joins them.
create or replace view public.customers_overview
with (security_invoker = true) as
with subs as (
  -- One subscriber per normalized email, so a case-variant duplicate cannot repeat a customer.
  select distinct on (lower(email))
    id as subscriber_id, lower(email) as email, name, plan, status, joined_at
  from public.subscribers
  order by lower(email), joined_at desc
),
merch as (
  select
    lower(buyer_email) as email,
    max(buyer_name) as name,
    count(*) as merch_orders,
    sum(amount) filter (where status not in ('cancelled', 'refunded')) as merch_amount,
    max(created_at) as last_at
  from public.merch_orders
  where buyer_email is not null
  group by 1
),
cards as (
  select
    lower(buyer_email) as email,
    count(*) as gift_cards,
    sum(amount_cents) as gift_cents,
    max(created_at) as last_at
  from public.gift_cards
  -- A pending card was never paid for: it is neither a purchase nor a customer.
  where status <> 'pending'
  group by 1
),
rentals as (
  select subscriber_id, count(*) as rentals, max(created_at) as last_at
  from public.orders
  group by 1
),
paid as (
  select subscriber_id, sum(amount_paid_cents) as paid_cents, max(paid_at) as last_at
  from public.subscription_invoices
  group by 1
),
keys as (
  select email from subs
  union
  select email from merch
  union
  select email from cards
)
select
  k.email,
  coalesce(s.name, m.name, k.email) as name,
  s.subscriber_id,
  (s.subscriber_id is not null) as is_subscriber,
  s.plan,
  s.status,
  coalesce(r.rentals, 0)::int as rentals,
  coalesce(m.merch_orders, 0)::int as merch_orders,
  coalesce(c.gift_cards, 0)::int as gift_cards,
  (
    coalesce(p.paid_cents, 0)
    + round(coalesce(m.merch_amount, 0) * 100)
    + coalesce(c.gift_cents, 0)
  )::bigint as total_spent_cents,
  greatest(s.joined_at, r.last_at, m.last_at, c.last_at, p.last_at) as last_activity
from keys k
left join subs s on s.email = k.email
left join merch m on m.email = k.email
left join cards c on c.email = k.email
left join rentals r on r.subscriber_id = s.subscriber_id
left join paid p on p.subscriber_id = s.subscriber_id;

-- security_invoker keeps the underlying admin-only RLS in force; anon gets
-- nothing either way, so drop the default grant too.
revoke all on public.customers_overview from anon;

-- NOTE: rollback is `drop view public.customers_overview;` (no data is stored).

-- What a member actually paid for each subscription invoice, from Stripe.
-- The plan price alone hides discount codes, gift cards and plan-change
-- credit, so the admin reads paid amounts here instead.
create table public.subscription_invoices (
  stripe_invoice_id text primary key,
  subscriber_id uuid not null references public.subscribers (id) on delete cascade,
  stripe_subscription_id text,
  plan public.plan_tier,
  billing_interval text check (billing_interval in ('month', 'year')),
  -- Cents. amount_paid = subtotal - discount - credit (gift card, plan credit).
  amount_paid_cents integer not null,
  subtotal_cents integer not null,
  discount_cents integer not null default 0,
  credit_cents integer not null default 0,
  coupon_name text,
  period_start timestamptz,
  period_end timestamptz,
  paid_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index subscription_invoices_subscriber_paid_idx
  on public.subscription_invoices (subscriber_id, paid_at desc);

alter table public.subscription_invoices enable row level security;

-- Written only by the service role (stripe-webhook, sync function).
create policy subscription_invoices_admin_select on public.subscription_invoices
  for select using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- NOTE: rollback removes the table; the rows can be rebuilt from Stripe with
-- the sync-subscription-invoices function.

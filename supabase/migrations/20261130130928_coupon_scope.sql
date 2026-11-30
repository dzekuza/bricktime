-- Where a discount code may be used. Annual subscriptions already carry the
-- built-in annual discount, so a code stacks on top of it only when the admin
-- turns that on for a promotion; existing codes stop applying to annual.
alter table public.coupons
  add column if not exists applies_to_merch boolean not null default true,
  add column if not exists applies_to_monthly boolean not null default true,
  add column if not exists applies_to_annual boolean not null default false;

comment on column public.coupons.applies_to_merch is
  'Code is valid for merch orders.';
comment on column public.coupons.applies_to_monthly is
  'Code is valid for monthly subscriptions (new or plan change).';
comment on column public.coupons.applies_to_annual is
  'Code is valid for annual subscriptions, on top of the annual discount.';

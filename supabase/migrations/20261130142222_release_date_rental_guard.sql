-- A set with a future release_date was hidden from the catalog but could
-- still be rented through its direct link. The member order guard now refuses
-- it until release, except for plans in early_access_tiers inside their
-- early_access_hours window (the same rule the storefront uses to list it).
-- Admin inserts (e.g. assigning a Mystery Box set) skip this guard as before.
create or replace function public.apply_member_rental_rules(p_order public.orders, p_is_courier_paid boolean)
 returns public.orders
 language plpgsql
 set search_path to ''
as $function$
declare
  v_order public.orders := p_order;
  v_sub record;
  v_allowed_tiers public.plan_tier[];
  v_product_value numeric;
  v_release_date timestamptz;
  v_early_hours integer;
  v_early_tiers text[];
  v_credits integer;
  v_used numeric;
begin
  -- Serialises concurrent checkouts by the same member so two inserts can't
  -- both fit into the same remaining budget.
  perform pg_advisory_xact_lock(hashtextextended(v_order.subscriber_id::text, 0));

  select plan, status, home_delivery, cancel_at, paused_until,
         name, last_name, phone, street, house_no, flat, city, postal_code,
         lp_terminal_id, lp_terminal_name
    into v_sub
  from public.subscribers
  where id = v_order.subscriber_id;

  if not found or v_sub.status is distinct from 'active'::public.subscriber_status then
    raise exception 'An active subscription is required to rent'
      using errcode = '42501';
  end if;

  if v_sub.paused_until is not null and v_sub.paused_until > now() then
    raise exception 'Subscription is paused'
      using errcode = '42501';
  end if;

  -- Mirrors CANCELLATION_GRACE_DAYS in Checkout.tsx: a member whose plan ends
  -- within 14 days can't start a new 30-day rental.
  if v_sub.cancel_at is not null and v_sub.cancel_at < now() + interval '14 days' then
    raise exception 'Subscription ends too soon to start a rental'
      using errcode = '42501';
  end if;

  select allowed_tiers, value, release_date, early_access_hours, early_access_tiers
    into v_allowed_tiers, v_product_value, v_release_date, v_early_hours, v_early_tiers
  from public.products
  where id = v_order.product_id;

  if v_allowed_tiers is null or not (v_sub.plan = any (v_allowed_tiers)) then
    raise exception 'Plan % does not include product %', v_sub.plan, v_order.product_id
      using errcode = '42501';
  end if;

  -- Same rule as isProductReleased in src/lib/release.ts.
  if v_release_date is not null and now() < v_release_date
     and not (
       v_sub.plan::text = any (coalesce(v_early_tiers, '{}'))
       and now() >= v_release_date - make_interval(hours => coalesce(v_early_hours, 0))
     ) then
    raise exception 'Product % is not released yet', v_order.product_id
      using errcode = '42501';
  end if;

  select credits into v_credits
  from public.plans
  where id = v_sub.plan;

  -- Same rule as useCredits: see public.used_credits.
  v_used := public.used_credits(v_order.subscriber_id);

  if v_used + coalesce(v_product_value, 0) > coalesce(v_credits, 0) then
    raise exception 'Product % exceeds the plan budget', v_order.product_id
      using errcode = 'check_violation';
  end if;

  -- Legenda (mega) includes door delivery; other plans need the monthly
  -- add-on or a paid courier fee for this order.
  if v_order.home_delivery and not p_is_courier_paid
     and v_sub.home_delivery is not true
     and v_sub.plan is distinct from 'mega'::public.plan_tier then
    raise exception 'Home delivery is not enabled for this subscription'
      using errcode = '42501';
  end if;

  if v_order.home_delivery and (
       nullif(trim(concat_ws(' ', v_sub.name, v_sub.last_name)), '') is null
    or nullif(trim(v_sub.phone), '') is null
    or nullif(trim(v_sub.street), '') is null
    or nullif(trim(v_sub.house_no), '') is null
    or nullif(trim(v_sub.city), '') is null
    or nullif(trim(v_sub.postal_code), '') is null
  ) then
    raise exception 'Home delivery needs a name, phone and full address'
      using errcode = 'check_violation';
  end if;

  v_order.delivery_name := nullif(trim(concat_ws(' ', v_sub.name, v_sub.last_name)), '');
  v_order.delivery_phone := v_sub.phone;
  if v_order.home_delivery then
    v_order.delivery_street := v_sub.street;
    v_order.delivery_house_no := v_sub.house_no;
    v_order.delivery_flat := v_sub.flat;
    v_order.delivery_city := v_sub.city;
    v_order.delivery_postal_code := v_sub.postal_code;
    v_order.lp_terminal_id := null;
    v_order.lp_terminal_name := null;
  else
    v_order.delivery_street := null;
    v_order.delivery_house_no := null;
    v_order.delivery_flat := null;
    v_order.delivery_city := null;
    v_order.delivery_postal_code := null;
    v_order.lp_terminal_id := coalesce(v_order.lp_terminal_id, v_sub.lp_terminal_id);
    v_order.lp_terminal_name := coalesce(v_order.lp_terminal_name, v_sub.lp_terminal_name);
  end if;

  v_order.amount := 0;
  v_order.stripe_session_id := null;
  v_order.status := 'processing';
  v_order.start_date := current_date;
  v_order.due_date := current_date + 30;
  -- Shipping, return and timestamp columns are written by admins and the
  -- lpexpress edge functions; a member only picks the product and delivery.
  v_order.return_note := null;
  v_order.return_requested_at := null;
  v_order.lp_parcel_id := null;
  v_order.lp_barcode := null;
  v_order.lp_tracking_state := null;
  v_order.lp_label_created_at := null;
  v_order.lp_return_terminal_id := null;
  v_order.lp_return_parcel_id := null;
  v_order.lp_return_barcode := null;
  v_order.lp_return_tracking_state := null;
  v_order.lp_return_label_created_at := null;
  v_order.created_at := now();
  v_order.updated_at := now();

  return v_order;
end;
$function$;

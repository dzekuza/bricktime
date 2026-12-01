import type Stripe from "https://esm.sh/stripe@14.21.0"
import type { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2"

const PLAN_KEYS = new Set([
  "mystery_s",
  "nano",
  "mystery_m",
  "mini",
  "standard",
  "mega",
])

/** One `subscription_invoices` row: what the member actually paid. */
export function toInvoiceRow(
  invoice: Stripe.Invoice,
  subscriberId: string,
  planKey: string | undefined
) {
  const subscriptionId =
    typeof invoice.subscription === "string"
      ? invoice.subscription
      : (invoice.subscription?.id ?? null)
  // The plan line, not a door-delivery add-on or proration line.
  const line =
    invoice.lines.data.find((l) => l.price?.recurring && !l.proration) ??
    invoice.lines.data[0]
  const interval = line?.price?.recurring?.interval
  const discountCents = (invoice.total_discount_amounts ?? []).reduce(
    (sum, d) => sum + d.amount,
    0
  )
  const coupon =
    invoice.discount?.coupon ??
    (invoice.discounts ?? [])
      .map((d) => (typeof d === "string" ? null : d.coupon))
      .find(Boolean) ??
    null
  return {
    stripe_invoice_id: invoice.id,
    subscriber_id: subscriberId,
    stripe_subscription_id: subscriptionId,
    plan: planKey && PLAN_KEYS.has(planKey) ? planKey : null,
    billing_interval:
      interval === "year" || interval === "month" ? interval : null,
    amount_paid_cents: invoice.amount_paid,
    subtotal_cents: invoice.subtotal,
    discount_cents: discountCents,
    // Customer balance (gift card, unused plan time) covers part of the total.
    credit_cents: Math.max(0, invoice.total - invoice.amount_paid),
    coupon_name: coupon?.name ?? coupon?.id ?? null,
    period_start: line?.period?.start
      ? new Date(line.period.start * 1000).toISOString()
      : null,
    period_end: line?.period?.end
      ? new Date(line.period.end * 1000).toISOString()
      : null,
    paid_at: new Date(
      (invoice.status_transitions?.paid_at ?? invoice.created) * 1000
    ).toISOString(),
  }
}

export async function saveSubscriptionInvoice(
  supabase: SupabaseClient,
  invoice: Stripe.Invoice,
  subscriberId: string,
  planKey: string | undefined
) {
  const { error } = await supabase
    .from("subscription_invoices")
    .upsert(toInvoiceRow(invoice, subscriberId, planKey), {
      onConflict: "stripe_invoice_id",
    })
  if (error) {
    console.error(`Saving invoice ${invoice.id} failed: ${error.message}`)
  }
}

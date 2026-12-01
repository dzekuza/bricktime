import { supabase } from "@/lib/supabase"

// The plans table is what the storefront and Stripe checkout charge from, so
// the admin must read prices here instead of keeping its own copy.
export async function fetchPlanPrices(): Promise<Record<string, number>> {
  const pricing = await fetchPlanPricing()
  return Object.fromEntries(
    Object.entries(pricing ?? {}).map(([id, p]) => [id, p.monthly])
  )
}

export type PlanPricing = Record<string, { monthly: number; annual: number }>

/** `null` when the plans can't be read, so callers don't show €0 as revenue. */
export async function fetchPlanPricing(): Promise<PlanPricing | null> {
  const { data, error } = await supabase
    .from("plans")
    .select("id, price, annual_price")
  if (error) {
    console.error("Plan prices failed to load:", error.message)
    return null
  }
  return Object.fromEntries(
    data.map((p) => [
      p.id,
      { monthly: Number(p.price), annual: Number(p.annual_price ?? p.price) },
    ])
  )
}

type BilledSubscriber = {
  plan: string
  current_period_start: string | null
  current_period_end: string | null
}

// An annual subscription's billing period is a year, so it is billed at the
// plan's per-month annual price. List price only: discount codes aren't known.
export function getMonthlyRevenue(
  sub: BilledSubscriber,
  pricing: PlanPricing
): number {
  const price = pricing[sub.plan]
  if (!price) return 0
  return isAnnual(sub) ? price.annual : price.monthly
}

const ANNUAL_MIN_DAYS = 40

function isAnnual(sub: BilledSubscriber): boolean {
  if (!sub.current_period_start || !sub.current_period_end) return false
  const days =
    (new Date(sub.current_period_end).getTime() -
      new Date(sub.current_period_start).getTime()) /
    86_400_000
  return days > ANNUAL_MIN_DAYS
}

export function formatEuro(amount: number): string {
  return `€${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

/** The latest subscription invoice Stripe took, in euros. */
export type LastPayment = {
  amount: number
  /** `amount` spread over the months it pays for (annual / 12). */
  monthly: number
  interval: "month" | "year" | null
  discount: number
  credit: number
  couponName: string | null
  paidAt: string
}

// What members actually paid (discount codes, gift cards, plan credit), from
// subscription_invoices, keyed by subscriber id. Empty when it can't be read,
// so callers fall back to the plan price.
export async function fetchLastPayments(): Promise<Record<string, LastPayment>> {
  const { data, error } = await supabase
    .from("subscription_invoices")
    .select(
      "subscriber_id, amount_paid_cents, discount_cents, credit_cents, coupon_name, billing_interval, paid_at"
    )
    .order("paid_at", { ascending: false })
  if (error) {
    console.error("Payments failed to load:", error.message)
    return {}
  }
  const latest: Record<string, LastPayment> = {}
  for (const row of data) {
    if (latest[row.subscriber_id]) continue
    const interval =
      row.billing_interval === "year" || row.billing_interval === "month"
        ? row.billing_interval
        : null
    const amount = row.amount_paid_cents / 100
    latest[row.subscriber_id] = {
      amount,
      monthly: interval === "year" ? amount / 12 : amount,
      interval,
      discount: row.discount_cents / 100,
      credit: row.credit_cents / 100,
      couponName: row.coupon_name,
      paidAt: row.paid_at,
    }
  }
  return latest
}

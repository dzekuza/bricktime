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

import { supabase } from "@/lib/supabase"

/** Mirrors the row shape returned by the `admin-sales` edge function. */
export type SaleKind =
  | "subscription"
  | "merch"
  | "gift_card"
  | "penalty"
  | "courier"
  | "other"

export type SaleStatus = "paid" | "refunded" | "partially_refunded"

export type SubscriptionState = "active" | "cancelling" | "paused" | "ended"

export type Sale = {
  id: string
  kind: SaleKind
  description: string
  customerEmail: string | null
  customerName: string | null
  amountCents: number
  refundedCents: number
  currency: string
  status: SaleStatus
  createdAt: string
  stripeUrl: string
  /** Subscription rows only; null for one-off payments. */
  subscriptionState: SubscriptionState | null
  /** Next renewal (active), end date (cancelling) or resume date (paused). */
  nextChargeAt: string | null
}

export const SALE_KIND_LABEL: Record<SaleKind, string> = {
  subscription: "Subscription",
  merch: "Merch",
  gift_card: "Gift card",
  penalty: "Penalty",
  courier: "Courier",
  other: "Other",
}

export const SALE_STATUS_LABEL: Record<SaleStatus, string> = {
  paid: "Paid",
  partially_refunded: "Partly refunded",
  refunded: "Refunded",
}

export const SALES_PERIODS = [
  { days: 30, label: "Last 30 days" },
  { days: 90, label: "Last 90 days" },
  { days: 365, label: "Last 12 months" },
] as const

export async function fetchSales(days: number): Promise<Sale[]> {
  const { data, error } = await supabase.functions.invoke<{
    sales?: Sale[]
    error?: string
  }>("admin-sales", { body: { days } })

  if (error) {
    // The generic "non-2xx" message hides the function's own error body.
    const body: unknown = await error.context?.json?.().catch(() => null)
    const detail =
      body && typeof body === "object" && "error" in body
        ? String(body.error)
        : null
    throw new Error(detail ?? error.message)
  }
  if (data?.error) throw new Error(data.error)
  return data?.sales ?? []
}

export function formatMoney(cents: number, currency = "eur") {
  return new Intl.NumberFormat("lt-LT", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(cents / 100)
}

export function netCents(sale: Sale) {
  return sale.amountCents - sale.refundedCents
}

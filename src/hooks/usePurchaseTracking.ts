import { useEffect } from "react"
import { useLocation } from "react-router-dom"

import { trackEvent } from "@/lib/analytics"
import { supabase } from "@/lib/supabase"

type Purchase = {
  // Stripe's Checkout Session id when the return URL has one.
  transactionId: string | null
  item: string
  // Known from the URL (gift cards, in-place plan changes); otherwise read
  // from the Checkout Session.
  value?: number
}

// Reads the URL Stripe sends the buyer back to after a paid checkout and
// reports one `purchase` per order with what was actually charged, so GA and
// Meta count it as a sale with its revenue.
export function usePurchaseTracking() {
  const { pathname, search } = useLocation()

  useEffect(() => {
    const purchase = getPurchase(pathname, new URLSearchParams(search))
    if (!purchase) return
    // A reload of the thank-you page is the same order, not a second one.
    const key = `ga-purchase:${pathname}${search}`
    if (sessionStorage.getItem(key)) return
    sessionStorage.setItem(key, "1")
    void reportPurchase(purchase)
  }, [pathname, search])
}

async function reportPurchase(purchase: Purchase) {
  const value =
    purchase.value ??
    (purchase.transactionId
      ? await getSessionValue(purchase.transactionId)
      : undefined)
  trackEvent("purchase", {
    // GA4 drops purchases that repeat a transaction_id, so a return without
    // a session id (a plan change swapped in place) gets a fresh one.
    transaction_id: purchase.transactionId ?? crypto.randomUUID(),
    currency: "EUR",
    ...(value !== undefined && { value }),
    items: [
      {
        item_id: purchase.item,
        item_name: purchase.item,
        quantity: 1,
        ...(value !== undefined && { price: value }),
      },
    ],
  })
}

// A failed lookup still reports the sale, only without revenue.
async function getSessionValue(sessionId: string): Promise<number | undefined> {
  const { data, error } = await supabase.functions.invoke<{
    amountCents: number
  }>("get-checkout-value", { body: { sessionId } })
  if (error || typeof data?.amountCents !== "number") return undefined
  return data.amountCents / 100
}

function getPurchase(
  pathname: string,
  params: URLSearchParams
): Purchase | null {
  const plan = params.get("plan")
  // An in-place plan change returns without Stripe filling the placeholder.
  const rawSessionId = params.get("session_id")
  const sessionId =
    rawSessionId && !rawSessionId.includes("{") ? rawSessionId : null
  // Only an in-place plan change (no Stripe session) carries its amount in
  // the URL; with a session, Stripe's figure is the one that counts.
  const valueCents = params.get("value_cents")
  const urlValue =
    !sessionId && valueCents !== null && Number.isFinite(Number(valueCents))
      ? Number(valueCents) / 100
      : undefined

  if (
    (pathname === "/prenumerata" || pathname === "/apmokejimas") &&
    params.get("success") === "true" &&
    plan
  ) {
    return { transactionId: sessionId, item: `plan:${plan}`, value: urlValue }
  }
  if (pathname === "/paskyra" && params.get("plan_changed") === "true" && plan) {
    return { transactionId: sessionId, item: `plan:${plan}`, value: urlValue }
  }
  if (pathname === "/merch/aciu" && sessionId) {
    return { transactionId: sessionId, item: "merch" }
  }
  if (pathname === "/dovanu-kuponas" && params.get("payment") === "success") {
    // `amount` is in cents.
    const amountCents = Number(params.get("amount"))
    return {
      transactionId: params.get("session") ?? params.get("code"),
      item: "gift_card",
      ...(amountCents > 0 && { value: amountCents / 100 }),
    }
  }
  if (params.get("courier_paid") === "true" && sessionId) {
    return { transactionId: sessionId, item: "courier" }
  }
  if (params.get("mystery_paid") === "true" && sessionId) {
    return { transactionId: sessionId, item: "mystery_courier" }
  }
  return null
}

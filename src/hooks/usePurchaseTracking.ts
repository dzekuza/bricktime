import { useEffect } from "react"
import { useLocation } from "react-router-dom"

import { trackEvent } from "@/lib/analytics"

type Purchase = {
  // Stripe's Checkout Session id when the return URL has one.
  transactionId: string | null
  item: string
  value?: number
}

// Reads the URL Stripe sends the buyer back to after a paid checkout and
// reports one GA `purchase` per order, so GA can count it as a key event.
export function usePurchaseTracking() {
  const { pathname, search } = useLocation()

  useEffect(() => {
    const purchase = getPurchase(pathname, new URLSearchParams(search))
    if (!purchase) return
    // A reload of the thank-you page is the same order, not a second one.
    const key = `ga-purchase:${pathname}${search}`
    if (sessionStorage.getItem(key)) return
    sessionStorage.setItem(key, "1")
    trackEvent("purchase", {
      // GA4 drops purchases that repeat a transaction_id, so a return without
      // a session id (a plan change swapped in place) gets a fresh one.
      transaction_id: purchase.transactionId ?? crypto.randomUUID(),
      currency: "EUR",
      ...(purchase.value !== undefined && { value: purchase.value }),
      items: [{ item_id: purchase.item, item_name: purchase.item }],
    })
  }, [pathname, search])
}

function getPurchase(
  pathname: string,
  params: URLSearchParams
): Purchase | null {
  const plan = params.get("plan")
  // An in-place plan change returns without Stripe filling the placeholder.
  const rawSessionId = params.get("session_id")
  const sessionId = rawSessionId && !rawSessionId.includes("{") ? rawSessionId : null

  if (
    (pathname === "/prenumerata" || pathname === "/apmokejimas") &&
    params.get("success") === "true" &&
    plan
  ) {
    return { transactionId: sessionId, item: `plan:${plan}` }
  }
  if (pathname === "/paskyra" && params.get("plan_changed") === "true" && plan) {
    return { transactionId: sessionId, item: `plan:${plan}` }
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

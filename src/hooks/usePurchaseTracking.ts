import { useEffect } from "react"
import { useLocation } from "react-router-dom"

import { trackEvent } from "@/lib/analytics"

type Purchase = {
  transactionId: string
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
    const key = `ga-purchase:${purchase.transactionId}`
    if (sessionStorage.getItem(key)) return
    sessionStorage.setItem(key, "1")
    trackEvent("purchase", {
      transaction_id: purchase.transactionId,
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
  const sessionId = params.get("session_id")

  if (
    (pathname === "/prenumerata" || pathname === "/apmokejimas") &&
    params.get("success") === "true" &&
    plan
  ) {
    return { transactionId: `plan-${plan}-${pathname}`, item: `plan:${plan}` }
  }
  if (pathname === "/paskyra" && params.get("plan_changed") === "true" && plan) {
    return { transactionId: `plan-${plan}-change`, item: `plan:${plan}` }
  }
  if (pathname === "/merch/aciu" && sessionId) {
    return { transactionId: sessionId, item: "merch" }
  }
  if (pathname === "/dovanu-kuponas" && params.get("payment") === "success") {
    const amount = Number(params.get("amount"))
    return {
      transactionId: params.get("session") ?? params.get("code") ?? "gift-card",
      item: "gift_card",
      ...(amount > 0 && { value: amount }),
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

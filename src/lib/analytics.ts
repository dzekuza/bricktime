const GA_MEASUREMENT_ID = import.meta.env.VITE_GA_MEASUREMENT_ID as
  | string
  | undefined
const META_PIXEL_ID = import.meta.env.VITE_META_PIXEL_ID as string | undefined
// Public container and brand ids (they were in index.html before consent gating).
const GTM_CONTAINER_ID = "GTM-K85CBBBC"
const OMNISEND_BRAND_ID = "6a735d82a589dfe14c452b99"

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
    fbq?: ((...args: unknown[]) => void) & {
      callMethod?: (...args: unknown[]) => void
      queue?: unknown[]
      loaded?: boolean
      version?: string
    }
    _fbq?: Window["fbq"]
    omnisend?: unknown[]
  }
}

let gaLoaded = false
// Events fired before GA loads (e.g. on the page Stripe returns to, before the
// consent provider's effect runs). Sent once GA loads; dropped if it never
// does, so nothing reaches Google without consent.
const pendingGaEvents: [string, Record<string, unknown> | undefined][] = []
const pendingPixelCalls: unknown[][] = []
let pixelLoaded = false
let gtmLoaded = false
let omnisendLoaded = false

let consentSignalled = false

// Google Consent Mode v2, basic form: nothing from Google loads before the
// banner is accepted, so the denied default and the grant are declared together
// here and travel with the first hit.
function signalGrantedConsent() {
  if (consentSignalled) return
  consentSignalled = true

  window.dataLayer = window.dataLayer ?? []
  window.gtag = function gtag() {
    // gtag.js only runs commands pushed as an `arguments` object; a plain
    // array is silently ignored.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments)
  }
  const signals = (state: "granted" | "denied") => ({
    ad_storage: state,
    ad_user_data: state,
    ad_personalization: state,
    analytics_storage: state,
  })
  window.gtag("consent", "default", signals("denied"))
  window.gtag("consent", "update", signals("granted"))
}

export function loadGoogleAnalytics() {
  if (gaLoaded || !GA_MEASUREMENT_ID) return
  gaLoaded = true

  const script = document.createElement("script")
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`
  document.head.appendChild(script)

  signalGrantedConsent()
  window.gtag!("js", new Date())
  window.gtag!("config", GA_MEASUREMENT_ID)
  for (const [name, params] of pendingGaEvents.splice(0)) {
    window.gtag!("event", name, params)
  }
}

export function loadMetaPixel() {
  if (pixelLoaded || !META_PIXEL_ID) return
  pixelLoaded = true

  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args)
    else fbq.queue!.push(args)
  } as NonNullable<Window["fbq"]>
  fbq.queue = []
  fbq.loaded = true
  fbq.version = "2.0"
  window.fbq = fbq
  window._fbq = fbq

  const script = document.createElement("script")
  script.async = true
  script.src = "https://connect.facebook.net/en_US/fbevents.js"
  document.head.appendChild(script)

  window.fbq("init", META_PIXEL_ID)
  window.fbq("track", "PageView")
  for (const call of pendingPixelCalls.splice(0)) {
    window.fbq(...call)
  }
}

export function loadGoogleTagManager() {
  if (gtmLoaded) return
  gtmLoaded = true

  signalGrantedConsent()
  window.dataLayer!.push({ "gtm.start": Date.now(), event: "gtm.js" })

  const script = document.createElement("script")
  script.async = true
  script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_CONTAINER_ID}`
  document.head.appendChild(script)
}

// Omnisend's web tracking (page views, browse behaviour for automations) sets
// its own cookies, so it waits for the same consent as analytics.
export function loadOmnisend() {
  if (omnisendLoaded) return
  omnisendLoaded = true

  window.omnisend = window.omnisend ?? []
  window.omnisend.push(["brandID", OMNISEND_BRAND_ID])
  window.omnisend.push(["track", "$pageViewed"])

  const script = document.createElement("script")
  script.async = true
  script.src = "https://omnisnippet1.com/inshop/launcher-v2.js"
  document.head.appendChild(script)
}

export function trackPageview(path: string) {
  if (gaLoaded) window.gtag?.("event", "page_view", { page_path: path })
  if (pixelLoaded) window.fbq?.("track", "PageView")
  if (omnisendLoaded) window.omnisend?.push(["track", "$pageViewed"])
}

export function trackEvent(name: string, params?: Record<string, unknown>) {
  if (gaLoaded) window.gtag?.("event", name, params)
  else pendingGaEvents.push([name, params])
  const pixelCall = toPixelCall(name, params)
  if (pixelLoaded) window.fbq?.(...pixelCall)
  else pendingPixelCalls.push(pixelCall)
}

/** False once `key` was reported in this tab, so a reload isn't counted twice. */
export function isFirstReport(key: string): boolean {
  try {
    if (sessionStorage.getItem(key)) return false
    sessionStorage.setItem(key, "1")
  } catch {
    // Blocked storage must not break the page; a reload may count twice.
  }
  return true
}

export type AnalyticsItem = {
  item_id: string
  item_name?: string
  item_variant?: string
  price?: number
  quantity?: number
}

/** A shopping event in GA4's shape; `value` is in euros. */
export function trackItems(
  name:
    | "view_item"
    | "add_to_cart"
    | "begin_checkout"
    | "add_payment_info"
    | "claim_set",
  items: AnalyticsItem[],
  value?: number
) {
  trackEvent(name, {
    ...(value !== undefined && { currency: "EUR", value }),
    items,
  })
}

// Meta only optimises ads and reports ROAS on its standard events, so GA's
// names are mapped to them; anything else stays a custom event.
const PIXEL_EVENTS: Record<string, string> = {
  view_item: "ViewContent",
  add_to_cart: "AddToCart",
  begin_checkout: "InitiateCheckout",
  add_payment_info: "AddPaymentInfo",
  purchase: "Purchase",
  sign_up: "CompleteRegistration",
  generate_lead: "Lead",
}

function toPixelCall(
  name: string,
  params?: Record<string, unknown>
): unknown[] {
  const event = PIXEL_EVENTS[name]
  // A Purchase without its amount would count as a €0 sale and skew ROAS.
  if (!event || (name === "purchase" && typeof params?.value !== "number")) {
    return ["trackCustom", name, params]
  }
  if (!Array.isArray(params?.items)) return ["track", event, params]
  const data = {
    currency: params.currency,
    value: params.value,
    content_type: "product",
    content_ids: (params.items as AnalyticsItem[]).map((item) => item.item_id),
    contents: (params.items as AnalyticsItem[]).map((item) => ({
      id: item.item_id,
      quantity: item.quantity ?? 1,
    })),
  }
  if (name !== "purchase") return ["track", event, data]
  // The eventID lets Meta drop a duplicate if the same order is sent twice.
  return ["track", event, data, { eventID: params.transaction_id }]
}

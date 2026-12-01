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
const pendingPixelEvents: [string, Record<string, unknown> | undefined][] = []
let pixelLoaded = false
let gtmLoaded = false
let omnisendLoaded = false

export function loadGoogleAnalytics() {
  if (gaLoaded || !GA_MEASUREMENT_ID) return
  gaLoaded = true

  const script = document.createElement("script")
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`
  document.head.appendChild(script)

  window.dataLayer = window.dataLayer ?? []
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer!.push(args)
  }
  window.gtag("js", new Date())
  window.gtag("config", GA_MEASUREMENT_ID)
  for (const [name, params] of pendingGaEvents.splice(0)) {
    window.gtag("event", name, params)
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
  for (const [name, params] of pendingPixelEvents.splice(0)) {
    window.fbq("trackCustom", name, params)
  }
}

export function loadGoogleTagManager() {
  if (gtmLoaded) return
  gtmLoaded = true

  window.dataLayer = window.dataLayer ?? []
  window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" })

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
  if (pixelLoaded) window.fbq?.("trackCustom", name, params)
  else pendingPixelEvents.push([name, params])
}

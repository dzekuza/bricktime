import type { Stripe } from "@stripe/stripe-js"
// The pure entry does not inject Stripe's script on import, only on loadStripe.
import { loadStripe } from "@stripe/stripe-js/pure"

const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY as
  | string
  | undefined

/** False when the key isn't configured, which hides the on-page wallet button. */
export const hasStripeKey = Boolean(publishableKey)

let stripePromise: Promise<Stripe | null> | null = null

/** Loads Stripe.js the first time a wallet button is shown. */
export function getStripe(): Promise<Stripe | null> | null {
  if (!publishableKey) return null
  stripePromise ??= loadStripe(publishableKey)
  return stripePromise
}

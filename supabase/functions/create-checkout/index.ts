import Stripe from "https://esm.sh/stripe@14.21.0"
import {
  createClient,
  type SupabaseClient,
} from "https://esm.sh/@supabase/supabase-js@2"

import {
  applyCoupon,
  COUPON_NOT_APPLICABLE,
  COUPON_SCOPE_COLUMNS,
  couponAppliesTo,
} from "../_shared/coupon.ts"
import { assertNoDowngradeWhileHolding } from "../_shared/downgrade-guard.ts"
import { getVatTaxRateId } from "../_shared/vat.ts"
import { HOME_DELIVERY_FEE_CENTS } from "../_shared/courier.ts"
import {
  isAllowedReturnUrl,
  stripeElements,
  walletSessionIdempotency,
} from "../_shared/stripe-elements.ts"

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!, {
  apiVersion: "2024-06-20",
  httpClient: Stripe.createFetchHttpClient(),
})

// Stripe's shortest allowed session lifetime. The gift card hold runs a little
// longer so the card can't be freed while the session can still be paid.
const SESSION_TTL_MINUTES = 30
const GIFT_CARD_HOLD_MINUTES = 35

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
}

const unauthorized = () =>
  new Response(JSON.stringify({ error: "Unauthorized" }), {
    status: 401,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  })

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders })
  }

  try {
    // Identity comes from the caller's token — body userId/userEmail are ignored
    // so nobody can start a checkout against another user's Stripe customer.
    const authHeader = req.headers.get("Authorization")
    if (!authHeader) return unauthorized()
    const userClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    )
    const { data: authData } = await userClient.auth.getUser()
    if (!authData.user) return unauthorized()
    const userId = authData.user.id
    const userEmail = authData.user.email

    const {
      planKey,
      billing,
      successUrl,
      cancelUrl,
      uiMode,
      returnUrl,
      giftCardCode,
      couponCode,
      homeDelivery,
    } = await req.json()

    // "elements" = the on-page Express Checkout button (Apple Pay, Google Pay);
    // anything else is the hosted Stripe Checkout redirect.
    const isElements = uiMode === "elements"
    if (isElements && !isAllowedReturnUrl(returnUrl)) {
      throw new Error("Invalid return URL")
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    )

    const { data: plan, error: planError } = await supabase
      .from("plans")
      .select("name, price, annual_price")
      .eq("id", planKey)
      .eq("active", true)
      .single()

    if (planError || !plan) throw new Error(`Unknown plan: ${planKey}`)

    const { data: subscriber } = await supabase
      .from("subscribers")
      .select("stripe_customer_id, stripe_subscription_id, plan")
      .eq("id", userId)
      .maybeSingle()

    // Cancelling and re-subscribing must not dodge the downgrade check: the
    // old plan stays on the subscriber row after cancellation.
    await assertNoDowngradeWhileHolding(
      supabase,
      userId,
      subscriber?.plan,
      planKey,
      plan.price
    )

    // Reuse the stored Stripe customer so history and subscriptions stay on one
    // customer; fall back to the email when it is missing or no longer exists.
    let customerId: string | null = null
    if (subscriber?.stripe_customer_id) {
      try {
        const customer = await stripe.customers.retrieve(
          subscriber.stripe_customer_id
        )
        if (!customer.deleted) customerId = customer.id
      } catch (err) {
        // Only a customer Stripe no longer knows falls back to a fresh one; any
        // other failure must not skip the duplicate-subscription check below.
        if ((err as { code?: string }).code !== "resource_missing") throw err
        customerId = null
      }
    }

    // A second subscription on the same customer would bill both. Plan
    // changes for members go through change-subscription instead. The stored
    // subscription is checked too, so a missing customer id can't skip it.
    const LIVE_STATUSES = [
      "active",
      "trialing",
      "past_due",
      "unpaid",
      "paused",
      "incomplete",
    ]
    let liveStatus: string | null = null
    if (subscriber?.stripe_subscription_id) {
      try {
        const stored = await stripe.subscriptions.retrieve(
          subscriber.stripe_subscription_id
        )
        if (LIVE_STATUSES.includes(stored.status)) liveStatus = stored.status
      } catch (err) {
        // A stored id Stripe no longer knows is a stale row; anything else
        // fails closed rather than risk a second subscription.
        if ((err as { code?: string }).code !== "resource_missing") throw err
      }
    }
    if (customerId && !liveStatus) {
      for await (const existing of stripe.subscriptions.list({
        customer: customerId,
        status: "all",
        limit: 100,
      })) {
        if (LIVE_STATUSES.includes(existing.status)) {
          liveStatus = existing.status
          break
        }
      }
    }
    if (liveStatus) {
      console.error(
        `create-checkout refused for ${userId}: a ${liveStatus} subscription exists`
      )
      const isPaymentProblem = [
        "past_due",
        "unpaid",
        "incomplete",
        "paused",
      ].includes(liveStatus)
      return new Response(
        JSON.stringify({
          error: isPaymentProblem
            ? "Tavo prenumeratos mokėjimas neužbaigtas. Atnaujink mokėjimo kortelę paskyroje („Mano prenumerata“) arba susisiek su mumis."
            : "Jau turi aktyvią prenumeratą. Planą pakeisk paskyroje – nauja prenumerata nebus kuriama.",
        }),
        {
          status: 409,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      )
    }

    // Stripe renders invoices in the customer's preferred locale, so it has to
    // be Lithuanian before the first invoice is finalized at checkout.
    if (customerId) {
      await stripe.customers.update(customerId, { preferred_locales: ["lt"] })
    } else {
      const [existing] = userEmail
        ? (await stripe.customers.list({ email: userEmail, limit: 1 })).data
        : []
      customerId = existing
        ? (
            await stripe.customers.update(existing.id, {
              preferred_locales: ["lt"],
            })
          ).id
        : (
            await stripe.customers.create({
              email: userEmail ?? undefined,
              preferred_locales: ["lt"],
              metadata: { userId },
            })
          ).id
    }
    const vatTaxRateId = await getVatTaxRateId(stripe)

    // Legenda (mega) includes free courier delivery — never charge the add-on fee for it.
    const chargeHomeDeliveryFee = homeDelivery && planKey !== "mega"

    // plans.annual_price is the discounted per-month rate; yearly billing charges
    // 12 of those once a year, so every line item must use the same interval.
    const isAnnual = billing === "annual"
    const interval = isAnnual ? "year" : "month"
    const monthsPerInterval = isAnnual ? 12 : 1

    const planPrice = isAnnual ? (plan.annual_price ?? plan.price) : plan.price

    // A coupon sent by code is priced here from the database, so the client
    // can't choose its own amount. Usage is counted by the webhook once the
    // session completes, not here — creating a session must not burn a use.
    let couponPlanPrice = planPrice
    let stripeCouponId: string | null = null
    let appliedCouponCode: string | null = null
    if (couponCode && !giftCardCode) {
      const { data: coupon } = await supabase
        .from("coupons")
        .select(
          `discount_type, discount_value, duration_months, max_uses, uses_count, expires_at, active, ${COUPON_SCOPE_COLUMNS}`
        )
        .eq("code", String(couponCode).trim().toUpperCase())
        .maybeSingle()
      const expired =
        coupon?.expires_at && new Date(coupon.expires_at) < new Date()
      const exhausted =
        coupon?.max_uses != null && coupon.uses_count >= coupon.max_uses
      if (!coupon || !coupon.active || expired || exhausted) {
        throw new Error("Kodas negalioja")
      }
      if (!couponAppliesTo(coupon, isAnnual ? "annual" : "monthly")) {
        throw new Error(COUPON_NOT_APPLICABLE)
      }
      const priced = await applyCoupon(
        stripe,
        {
          type: coupon.discount_type,
          value: Number(coupon.discount_value),
          durationMonths: coupon.duration_months,
        },
        planPrice,
        monthsPerInterval
      )
      couponPlanPrice = priced.monthlyPrice
      stripeCouponId = priced.stripeCouponId
      appliedCouponCode = String(couponCode).trim().toUpperCase()
    }

    // Prices always come from the database; the client never sends an amount.
    const unitAmount = Math.round(couponPlanPrice * 100) * monthsPerInterval

    let giftCardDiscountCents = 0
    const heldGiftCardCode = giftCardCode
      ? String(giftCardCode).toUpperCase()
      : null
    if (heldGiftCardCode) {
      const balanceCents = await holdGiftCard(supabase, heldGiftCardCode, userId)

      // Cap at the first invoice so Stripe never sees an oversized coupon.
      const firstInvoiceCents =
        unitAmount + (chargeHomeDeliveryFee ? HOME_DELIVERY_FEE_CENTS * monthsPerInterval : 0)
      giftCardDiscountCents = Math.min(balanceCents, firstInvoiceCents)
    }

    // From here on a gift card is held; let it go again if Stripe fails, so a
    // failed attempt doesn't lock the member out of their own card.
    try {
      // `once` keeps the credit on the first invoice only; later months bill in full.
      const giftCardCoupon =
        giftCardDiscountCents > 0
          ? await stripe.coupons.create({
              amount_off: giftCardDiscountCents,
              currency: "eur",
              duration: "once",
              max_redemptions: 1,
              name: "Dovanų kortelė",
            })
          : null

      const sessionParams = {
        expires_at: Math.floor(Date.now() / 1000) + SESSION_TTL_MINUTES * 60,
        mode: "subscription" as const,
        // Checkout writes its page language onto the customer, which then
        // decides the invoice language; without this it follows the browser
        // (en-GB) and undoes the lt locale set elsewhere.
        locale: "lt",
        line_items: [
          {
            price_data: {
              currency: "eur",
              product_data: { name: plan.name ?? `BRICKTIME ${planKey}` },
              unit_amount: unitAmount,
              recurring: { interval },
            },
            quantity: 1,
          },
          ...(chargeHomeDeliveryFee
            ? [
                {
                  price_data: {
                    currency: "eur",
                    product_data: { name: "Pristatymas į duris" },
                    unit_amount: HOME_DELIVERY_FEE_CENTS * monthsPerInterval,
                    recurring: { interval },
                  },
                  quantity: 1,
                },
              ]
            : []),
        ],
        ...((giftCardCoupon || stripeCouponId) && {
          discounts: [{ coupon: (giftCardCoupon?.id ?? stripeCouponId)! }],
        }),
        customer: customerId,
        client_reference_id: userId,
        metadata: {
          userId,
          planKey,
          billing: billing ?? "monthly",
          homeDelivery: homeDelivery ? "true" : "false",
          ...(giftCardCoupon && {
            giftCardCode: String(giftCardCode).toUpperCase(),
            // The webhook spends exactly this from the card's balance.
            giftCardCents: String(giftCardDiscountCents),
          }),
          ...(appliedCouponCode && { couponCode: appliedCouponCode }),
        },
        subscription_data: {
          default_tax_rates: [vatTaxRateId],
          metadata: {
            userId,
            planKey,
            billing: billing ?? "monthly",
            homeDelivery: homeDelivery ? "true" : "false",
          },
        },
      } satisfies Stripe.Checkout.SessionCreateParams

      // Two checkouts racing past the duplicate check above (a double
      // click) share this key, so Stripe opens one session, not two.
      const idempotencyKey = `checkout-${userId}-${planKey}-${billing ?? "monthly"}-${Math.floor(Date.now() / 10_000)}`

      if (isElements) {
        const { idempotencyKey: walletKey, expiresAt } =
          await walletSessionIdempotency(
            `checkout-${userId}-${planKey}-${billing ?? "monthly"}-elements`,
            {
              homeDelivery: !!homeDelivery,
              returnUrl,
              giftCardCode: giftCardCode ?? null,
              couponCode: couponCode ?? null,
            },
            SESSION_TTL_MINUTES
          )
        const session = await stripeElements.checkout.sessions.create(
          {
            ...sessionParams,
            expires_at: expiresAt,
            ui_mode: "elements",
            return_url: returnUrl,
          } as Parameters<typeof stripeElements.checkout.sessions.create>[0],
          { idempotencyKey: walletKey }
        )
        return new Response(
          JSON.stringify({ clientSecret: session.client_secret }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        )
      }

      const session = await stripe.checkout.sessions.create(
        { ...sessionParams, success_url: successUrl, cancel_url: cancelUrl },
        { idempotencyKey }
      )

      return new Response(JSON.stringify({ url: session.url }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      })
    } catch (stripeError) {
      if (heldGiftCardCode)
        await releaseGiftCard(supabase, heldGiftCardCode, userId)
      if (
        (stripeError as { type?: string }).type === "StripeIdempotencyError"
      ) {
        throw new Error(
          "Mokėjimas jau ruošiamas – palauk kelias sekundes ir bandyk dar kartą."
        )
      }
      throw stripeError
    }
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    })
  }
})

// Check and claim in one conditional UPDATE, so two checkouts racing for the
// same card can't both get it. Returns the card's remaining balance in cents.
// A card already spent once belongs to that account only.
async function holdGiftCard(
  supabase: SupabaseClient,
  code: string,
  userId: string
): Promise<number> {
  const now = new Date()
  const holdUntil = new Date(now.getTime() + GIFT_CARD_HOLD_MINUTES * 60_000)
  const { data: card, error } = await supabase
    .from("gift_cards")
    .update({ reserved_until: holdUntil.toISOString(), reserved_by: userId })
    .eq("code", code)
    .eq("status", "active")
    .gt("expires_at", now.toISOString())
    .gt("balance_cents", 0)
    .or(`reserved_until.is.null,reserved_until.lte.${now.toISOString()}`)
    .or(`redeemed_by_user_id.is.null,redeemed_by_user_id.eq.${userId}`)
    .select("balance_cents")
    .maybeSingle()
  if (error) {
    console.error(`Gift card hold failed for ${code}: ${error.message}`)
    throw new Error("Dovanų kortelės patikrinti nepavyko. Bandyk dar kartą.")
  }
  if (card) return card.balance_cents

  const { data: existing } = await supabase
    .from("gift_cards")
    .select("status, expires_at, reserved_until")
    .eq("code", code)
    .maybeSingle()
  const isHeld =
    existing?.status === "active" &&
    new Date(existing.expires_at) > now &&
    existing.reserved_until != null &&
    new Date(existing.reserved_until) > now
  throw new Error(
    isHeld
      ? "Ši dovanų kortelė jau naudojama kitame neužbaigtame užsakyme. Pabandyk po 35 min."
      : "Dovanų kortelė negalioja"
  )
}

async function releaseGiftCard(
  supabase: SupabaseClient,
  code: string,
  userId: string
) {
  const { error } = await supabase
    .from("gift_cards")
    .update({ reserved_until: null, reserved_by: null })
    .eq("code", code)
    .eq("status", "active")
    .eq("reserved_by", userId)
  if (error) {
    console.error(`Releasing gift card ${code} failed: ${error.message}`)
  }
}

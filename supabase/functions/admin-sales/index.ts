import Stripe from "https://esm.sh/stripe@14.21.0"
import {
  createClient,
  type SupabaseClient,
} from "https://esm.sh/@supabase/supabase-js@2"

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!, {
  apiVersion: "2024-06-20",
  httpClient: Stripe.createFetchHttpClient(),
})

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  })

const DEFAULT_DAYS = 90
const MAX_DAYS = 730
const MAX_ROWS = 5000

type SaleKind =
  | "subscription"
  | "merch"
  | "gift_card"
  | "penalty"
  | "courier"
  | "other"

type SaleStatus = "paid" | "refunded" | "partially_refunded"

type SubscriptionState = "active" | "cancelling" | "paused" | "ended"

type Sale = {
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
  /** Next renewal (active) or end date (cancelling), ISO. */
  nextChargeAt: string | null
}

// Subscription money only lives in Stripe (no DB ledger), so the Sales page
// reads Stripe directly: paid subscription invoices cover first payments,
// renewals and plan changes; completed one-off Checkout Sessions cover merch,
// gift cards, penalties and courier fees. Merch sessions also create an
// invoice, which is skipped here because it has no subscription.
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders })
  }

  try {
    const authHeader = req.headers.get("Authorization")
    if (!authHeader) return json({ error: "Missing Authorization header" }, 401)

    const callerClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    )
    const {
      data: { user: caller },
    } = await callerClient.auth.getUser()
    if (caller?.app_metadata?.role !== "admin") {
      return json({ error: "Forbidden" }, 403)
    }

    const body = await req.json().catch(() => ({}))
    const requestedDays = Number(body?.days)
    const days = Number.isFinite(requestedDays)
      ? Math.min(Math.max(Math.round(requestedDays), 1), MAX_DAYS)
      : DEFAULT_DAYS
    const since = Math.floor(Date.now() / 1000) - days * 86400

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    )

    const [invoices, sessions, plansRes] = await Promise.all([
      stripe.invoices
        .list({
          status: "paid",
          created: { gte: since },
          limit: 100,
          expand: ["data.charge", "data.subscription"],
        })
        .autoPagingToArray({ limit: MAX_ROWS }),
      stripe.checkout.sessions
        .list({
          status: "complete",
          created: { gte: since },
          limit: 100,
          expand: ["data.payment_intent.latest_charge"],
        })
        .autoPagingToArray({ limit: MAX_ROWS }),
      supabase.from("plans").select("id, name"),
    ])

    if (plansRes.error) throw new Error(plansRes.error.message)
    const planRows = (plansRes.data ?? []) as {
      id: string
      name: string | null
    }[]
    const planNames = new Map<string, string>(
      planRows.map((p) => [p.id, p.name ?? p.id])
    )

    const oneOff = sessions.filter(
      (s: Stripe.Checkout.Session) =>
        s.mode === "payment" && s.payment_status === "paid"
    )
    const merchItems = await loadMerchItems(
      supabase,
      oneOff
        .filter((s: Stripe.Checkout.Session) => s.metadata?.type === "merch")
        .map((s: Stripe.Checkout.Session) => s.id)
    )

    const sales: Sale[] = [
      ...invoices
        .filter((inv: Stripe.Invoice) => inv.subscription)
        .map((inv: Stripe.Invoice) => toSubscriptionSale(inv, planNames)),
      ...oneOff.map((s: Stripe.Checkout.Session) =>
        toCheckoutSale(s, merchItems)
      ),
    ].sort((a, b) => b.createdAt.localeCompare(a.createdAt))

    return json({ sales, days })
  } catch (err) {
    console.error("admin-sales failed:", (err as Error).message)
    return json({ error: "Could not load sales from Stripe" }, 500)
  }
})

const BILLING_REASON_LABEL: Record<string, string> = {
  subscription_create: "New subscription",
  subscription_cycle: "Renewal",
  subscription_update: "Plan change",
}

function toSubscriptionSale(
  inv: Stripe.Invoice,
  planNames: Map<string, string>
): Sale {
  const planKey = inv.subscription_details?.metadata?.planKey
  const billing = inv.subscription_details?.metadata?.billing
  const planName = planKey ? (planNames.get(planKey) ?? planKey) : null
  const reason =
    BILLING_REASON_LABEL[inv.billing_reason ?? ""] ?? "Subscription payment"
  const parts = [reason, planName, billing === "annual" ? "annual" : null]
  const charge = typeof inv.charge === "object" ? inv.charge : null

  return {
    id: inv.id,
    kind: "subscription",
    description: parts.filter(Boolean).join(" · "),
    customerEmail: inv.customer_email,
    customerName: inv.customer_name,
    amountCents: inv.amount_paid,
    refundedCents: charge?.amount_refunded ?? 0,
    currency: inv.currency,
    status: toStatus(inv.amount_paid, charge?.amount_refunded ?? 0),
    createdAt: new Date(
      (inv.status_transitions.paid_at ?? inv.created) * 1000
    ).toISOString(),
    stripeUrl: dashboardUrl(inv.livemode, `invoices/${inv.id}`),
    ...toNextCharge(
      typeof inv.subscription === "object" ? inv.subscription : null
    ),
  }
}

// Every invoice of a subscription shows the same, current next charge: it
// answers "when does this member pay again", not "what followed this payment".
function toNextCharge(sub: Stripe.Subscription | null): {
  subscriptionState: SubscriptionState | null
  nextChargeAt: string | null
} {
  if (!sub) return { subscriptionState: null, nextChargeAt: null }
  const periodEnd = new Date(sub.current_period_end * 1000).toISOString()
  if (["canceled", "incomplete_expired", "unpaid"].includes(sub.status)) {
    return { subscriptionState: "ended", nextChargeAt: null }
  }
  if (sub.pause_collection) {
    const resumesAt = sub.pause_collection.resumes_at
    return {
      subscriptionState: "paused",
      nextChargeAt: resumesAt ? new Date(resumesAt * 1000).toISOString() : null,
    }
  }
  if (sub.cancel_at_period_end || sub.cancel_at) {
    const endsAt = sub.cancel_at
      ? new Date(sub.cancel_at * 1000).toISOString()
      : periodEnd
    return { subscriptionState: "cancelling", nextChargeAt: endsAt }
  }
  return { subscriptionState: "active", nextChargeAt: periodEnd }
}

function toCheckoutSale(
  s: Stripe.Checkout.Session,
  merchItems: Map<string, string>
): Sale {
  const pi = typeof s.payment_intent === "object" ? s.payment_intent : null
  const charge =
    pi && typeof pi.latest_charge === "object" ? pi.latest_charge : null
  const refunded = charge?.amount_refunded ?? 0
  const amount = s.amount_total ?? 0
  const { kind, description } = describeCheckout(s, merchItems)

  return {
    id: s.id,
    kind,
    description,
    customerEmail: s.customer_details?.email ?? s.customer_email,
    customerName: s.customer_details?.name ?? null,
    amountCents: amount,
    refundedCents: refunded,
    currency: s.currency ?? "eur",
    status: toStatus(amount, refunded),
    createdAt: new Date(s.created * 1000).toISOString(),
    stripeUrl: pi
      ? dashboardUrl(s.livemode, `payments/${pi.id}`)
      : dashboardUrl(s.livemode, `checkout/sessions/${s.id}`),
    subscriptionState: null,
    nextChargeAt: null,
  }
}

function describeCheckout(
  s: Stripe.Checkout.Session,
  merchItems: Map<string, string>
): { kind: SaleKind; description: string } {
  const meta = s.metadata ?? {}
  switch (meta.type) {
    case "merch":
      return {
        kind: "merch",
        description: merchItems.get(s.id) ?? "Merch order",
      }
    case "penalty":
      return { kind: "penalty", description: "Penalty (missing parts / late)" }
    case "rental_courier":
      return { kind: "courier", description: "Courier delivery · rental" }
    case "mystery_courier":
      return { kind: "courier", description: "Courier delivery · Mystery Box" }
  }
  // Gift card checkouts predate the `type` tag; they carry the card code.
  if (meta.code && meta.recipientEmail) {
    return {
      kind: "gift_card",
      description: `Gift card ${meta.code} → ${meta.recipientEmail}`,
    }
  }
  return { kind: "other", description: "One-off payment" }
}

type MerchOrderRow = {
  stripe_session_id: string
  item_name: string
  size: string | null
}

async function loadMerchItems(
  // deno-lint-ignore no-explicit-any
  supabase: SupabaseClient<any>,
  sessionIds: string[]
): Promise<Map<string, string>> {
  const items = new Map<string, string>()
  if (sessionIds.length === 0) return items

  const { data, error } = await supabase
    .from("merch_orders")
    .select("stripe_session_id, item_name, size")
    .in("stripe_session_id", sessionIds)
  if (error) {
    console.error("admin-sales merch lookup failed:", error.message)
    return items
  }

  const rows = (data ?? []) as MerchOrderRow[]
  for (const row of rows) {
    const label = row.size ? `${row.item_name} (${row.size})` : row.item_name
    const prev = items.get(row.stripe_session_id)
    items.set(row.stripe_session_id, prev ? `${prev}, ${label}` : label)
  }
  return items
}

function toStatus(amount: number, refunded: number): SaleStatus {
  if (refunded <= 0) return "paid"
  return refunded >= amount ? "refunded" : "partially_refunded"
}

function dashboardUrl(livemode: boolean, path: string) {
  return `https://dashboard.stripe.com/${livemode ? "" : "test/"}${path}`
}

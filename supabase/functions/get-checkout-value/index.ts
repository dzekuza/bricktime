import Stripe from "https://esm.sh/stripe@14.21.0"

// Returns what a paid Checkout Session charged, so the storefront can report
// the real order value (after discounts, gift cards and delivery) to GA and
// Meta. Session ids are unguessable and only the buyer is sent back with one;
// the answer holds the amount and currency only.

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!, {
  apiVersion: "2024-06-20",
  httpClient: Stripe.createFetchHttpClient(),
})

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
}

function json(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  })
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders })
  }
  if (req.method !== "POST") return json(405, { error: "Method not allowed" })

  try {
    const { sessionId } = await req.json()
    if (typeof sessionId !== "string" || !/^cs_[A-Za-z0-9_]+$/.test(sessionId)) {
      return json(400, { error: "sessionId is required" })
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId)
    if (session.status !== "complete" || session.amount_total === null) {
      return json(404, { error: "Session is not paid" })
    }
    return json(200, {
      amountCents: session.amount_total,
      currency: (session.currency ?? "eur").toUpperCase(),
    })
  } catch (error) {
    console.error("get-checkout-value failed", error)
    return json(404, { error: "Session not found" })
  }
})

import Stripe from "https://esm.sh/stripe@14.21.0"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

import { saveSubscriptionInvoice } from "../_shared/subscription-invoice.ts"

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

const INVOICES_PER_SUBSCRIPTION = 24

// Admin-only: copies paid subscription invoices from Stripe into
// subscription_invoices. stripe-webhook records new ones; this fills in
// invoices paid before it did, and is safe to run again (upsert by id).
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

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    )
    const { data: subscribers, error } = await supabase
      .from("subscribers")
      .select("id, stripe_subscription_id")
      .not("stripe_subscription_id", "is", null)
    if (error) throw new Error(error.message)

    let saved = 0
    for (const s of subscribers ?? []) {
      const subscription = await stripe.subscriptions.retrieve(
        s.stripe_subscription_id
      )
      const invoices = await stripe.invoices.list({
        subscription: s.stripe_subscription_id,
        status: "paid",
        limit: INVOICES_PER_SUBSCRIPTION,
      })
      for (const invoice of invoices.data) {
        await saveSubscriptionInvoice(
          supabase,
          invoice,
          s.id,
          subscription.metadata?.planKey
        )
        saved += 1
      }
    }
    return json({ subscribers: subscribers?.length ?? 0, invoices: saved })
  } catch (err) {
    console.error("sync-subscription-invoices failed:", (err as Error).message)
    return json({ error: (err as Error).message }, 500)
  }
})

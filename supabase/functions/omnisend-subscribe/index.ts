import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

import { omnisendFetch } from "../_shared/omnisend.ts"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Where the sign-up came from: the coming-soon waitlist or the newsletter
// box on registration. Each gets its own tag, and only the waitlist fires the
// event that starts the coming-soon automation (its confirmation email).
const SOURCES = {
  "coming-soon": { tag: "coming-soon", eventName: "coming soon subscribed" },
  registration: { tag: "registered", eventName: null },
} as const

type Source = keyof typeof SOURCES

function isSource(value: unknown): value is Source {
  return typeof value === "string" && Object.hasOwn(SOURCES, value)
}

// The registration path sends no confirmation email of its own, so it only
// ever subscribes the caller's own address, and only once that address is
// confirmed and the account opted in at sign-up. The email comes from the
// caller's session, never from the request body.
type RegistrationCheck =
  | {
      ok: true
      email: string
      userId: string
      metadata: Record<string, unknown>
    }
  | { ok: false; status: number; code: string }

async function checkRegistrationOptIn(
  authHeader: string | null
): Promise<RegistrationCheck> {
  if (!authHeader) return { ok: false, status: 401, code: "not_signed_in" }

  const userClient = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: authHeader } } }
  )
  const { data, error } = await userClient.auth.getUser()
  const user = data.user
  if (error || !user?.email) {
    return { ok: false, status: 401, code: "not_signed_in" }
  }
  if (!user.email_confirmed_at) {
    return { ok: false, status: 403, code: "email_not_confirmed" }
  }
  if (user.user_metadata?.newsletter_opt_in !== true) {
    return { ok: false, status: 403, code: "no_opt_in" }
  }
  return {
    ok: true,
    email: user.email,
    userId: user.id,
    metadata: user.user_metadata ?? {},
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders })
  }

  try {
    const body = await req.json()
    const source: Source = isSource(body.source) ? body.source : "coming-soon"
    const { tag, eventName } = SOURCES[source]

    let email: unknown = body.email
    let registration: Extract<RegistrationCheck, { ok: true }> | null = null
    if (source === "registration") {
      const check = await checkRegistrationOptIn(
        req.headers.get("Authorization")
      )
      if (!check.ok) {
        return new Response(
          JSON.stringify({
            error: { code: check.code, message: "Not allowed" },
          }),
          {
            status: check.status,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        )
      }
      // Already on the list from an earlier sign-in: nothing to do.
      if (check.metadata.newsletter_synced_at) {
        return new Response(JSON.stringify({ ok: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        })
      }
      registration = check
      email = check.email
    }

    if (!email || typeof email !== "string" || !EMAIL_RE.test(email)) {
      return new Response(
        JSON.stringify({
          error: {
            code: "invalid_email",
            message: "A valid email is required",
          },
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      )
    }

    const apiKey = Deno.env.get("OMNISEND_API_KEY")
    if (!apiKey) {
      throw new Error("OMNISEND_API_KEY is not configured")
    }

    const normalizedEmail = email.trim().toLowerCase()

    const res = await omnisendFetch(apiKey, "/contacts", {
      method: "POST",
      body: {
        identifiers: [
          {
            type: "email",
            id: normalizedEmail,
            channels: { email: { status: "subscribed" } },
          },
        ],
      },
    })

    // An existing contact answers 200 and a new one 201, so any other status is a failure.
    if (!res.ok) {
      const detail = await res.text()
      console.error(`Omnisend contact upsert failed: ${res.status} ${detail}`)
      return new Response(
        JSON.stringify({
          error: { code: "omnisend_error", message: "Failed to subscribe" },
        }),
        {
          status: 502,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      )
    }

    // A separate call: `tags` on the contact itself now replaces the whole list
    // (v5 appended), which would wipe the tags of an existing customer. Tried
    // twice; the confirmation email below must go out either way.
    let isTagged = false
    for (let attempt = 1; attempt <= 2 && !isTagged; attempt++) {
      const tagRes = await omnisendFetch(apiKey, "/contacts/tags", {
        method: "POST",
        body: { emails: [normalizedEmail], tags: [tag] },
      })
      isTagged = tagRes.ok
      if (!isTagged) {
        console.error(
          `Omnisend tagging failed (try ${attempt}): ${tagRes.status} ${await tagRes.text()}`
        )
      }
    }

    if (eventName) {
      const eventRes = await omnisendFetch(apiKey, "/events", {
        method: "POST",
        body: {
          eventName,
          origin: "api",
          contact: { email: normalizedEmail },
          properties: {},
        },
      })

      if (!eventRes.ok) {
        console.error(
          `Omnisend event push failed: ${eventRes.status} ${await eventRes.text()}`
        )
      }
    }

    if (!isTagged) {
      return new Response(
        JSON.stringify({
          error: {
            code: "omnisend_tag_error",
            message: "Subscribed, but not tagged",
          },
        }),
        {
          status: 502,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      )
    }

    if (registration) {
      const admin = createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
      )
      const { error: markError } = await admin.auth.admin.updateUserById(
        registration.userId,
        {
          user_metadata: {
            ...registration.metadata,
            newsletter_synced_at: new Date().toISOString(),
          },
        }
      )
      // Subscribing again later is harmless (the upsert is idempotent), so a
      // failed marker is only logged.
      if (markError) console.error("Failed to mark newsletter sync:", markError)
    }

    return new Response(JSON.stringify({ ok: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    })
  } catch (err) {
    console.error("omnisend-subscribe error:", err)
    return new Response(
      JSON.stringify({
        error: { code: "unexpected_error", message: "Something went wrong" },
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    )
  }
})

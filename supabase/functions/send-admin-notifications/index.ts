// Drains the admin_notifications outbox to every configured channel: WhatsApp
// (Meta Cloud API or Twilio) and/or Telegram.
//
// Service-role only: invoked every minute by pg_cron (see the
// 20261122120000_admin_notifications migration). Alerts that arrive while
// alerts, or their kind, are switched off are marked 'skipped' rather than left
// pending, so turning them on later does not flush a backlog of stale alerts.
// The one exception is the admin-only 'test' alert, which is sent even while
// alerts are off so delivery can be checked first (it is capped at 10 per
// rolling 24 hours). Rows are left pending only when no channel is configured
// yet or a send failed in a way worth retrying.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2"
import {
  formatAdminMessage,
  formatAlertCard,
  formatTelegramMessage,
} from "../_shared/admin-notifications.ts"
import { renderAlertCard } from "../_shared/alert-card.ts"
import {
  isAnyChannelConfigured,
  sendAdminAlert,
} from "../_shared/alert-channels.ts"
import { isTelegramConfigured } from "../_shared/telegram.ts"

// Total sends per alert: the first try plus three retries.
const MAX_ATTEMPTS = 4
const BATCH_SIZE = 20
// Wall-clock budget for one run. Each send has its own timeout, but 20 slow
// sends in a row would outlast the cron call and overlap the next minute's
// run; past the budget the rest of the batch stays pending for the next run.
const DRAIN_BUDGET_MS = 20_000
// Rendering a card costs about 100 ms of CPU and the runtime caps CPU per
// request, so past this many a run sends the rest of its batch as text.
const MAX_CARDS_PER_RUN = 5
// Older than this and the alert is noise, not news.
const MAX_AGE_MS = 6 * 60 * 60 * 1000
// Alerts that anyone with an account can trigger without paying per event
// (signups fire before email confirmation, forms and reviews are member input,
// and a member can rent and return in a loop). The cap, counted over a rolling
// 24 hours, bounds what a flood of fake activity can cost in WhatsApp
// messages. Runs do not overlap (cron every minute, 20 s budget), so the
// in-memory count is enough; a manual parallel invocation could overshoot by
// at most one batch. The kinds here must match the partial index in migration
// 20261122130100. Paid events
// (subscriptions, merch, gift cards) are not capped: money backs them. Rentals
// get a higher cap because they are real business; past it, check the admin
// Orders page instead of the alerts.
const DAILY_CAPS: Record<string, number> = {
  new_subscriber: 20,
  rental_order: 100,
  mystery_request: 30,
  return_requested: 30,
  missing_part_request: 30,
  product_review: 30,
  community_post: 60,
  test: 10,
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  })

const fail = (status: number, code: string, message: string) =>
  json({ error: { code, message } }, status)

// The gateway (verify_jwt) has already validated the JWT signature.
function isServiceRole(req: Request): boolean {
  const bearer = req.headers
    .get("Authorization")
    ?.replace(/^Bearer\s+/i, "")
    .trim()
  if (!bearer) return false
  try {
    const claims = JSON.parse(atob(bearer.split(".")[1] ?? ""))
    return claims.role === "service_role"
  } catch {
    return false
  }
}

type Settings = { enabled?: boolean; kinds?: Record<string, boolean> }

Deno.serve(async (req) => {
  if (!isServiceRole(req)) {
    return fail(401, "unauthorized", "Service role required")
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  )

  // A failed read must not look like "disabled": that would mark the whole
  // batch skipped for good. Leave the rows pending and try again next minute.
  const { data: setting, error: settingError } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "admin_whatsapp")
    .maybeSingle()
  if (settingError) {
    console.error("Settings read failed:", settingError.message)
    return fail(500, "settings_read_failed", "Could not read the settings")
  }
  const settings = (setting?.value ?? {}) as Settings
  const configured = isAnyChannelConfigured()

  const { data: sentToday, error: capError } = await supabase
    .from("admin_notifications")
    .select("kind")
    .in("kind", Object.keys(DAILY_CAPS))
    .eq("status", "sent")
    .gte("sent_at", new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
  if (capError) {
    console.error("Capped alert count failed:", capError.message)
    return fail(500, "outbox_read_failed", "Could not read the outbox")
  }
  const alertsLeft = new Map(
    Object.entries(DAILY_CAPS).map(([kind, cap]) => [
      kind,
      cap - (sentToday ?? []).filter((row) => row.kind === kind).length,
    ])
  )

  const { data: rows, error } = await supabase
    .from("admin_notifications")
    .select("id, kind, payload, attempts, created_at")
    .eq("status", "pending")
    .order("created_at")
    .limit(BATCH_SIZE)
  if (error) {
    console.error("Outbox read failed:", error.message)
    return fail(500, "outbox_read_failed", "Could not read the outbox")
  }

  const summary = { sent: 0, skipped: 0, failed: 0, retry: 0 }

  const startedAt = Date.now()
  let cardsRendered = 0

  for (const row of rows ?? []) {
    if (Date.now() - startedAt > DRAIN_BUDGET_MS) break

    const isStale = Date.now() - Date.parse(row.created_at) > MAX_AGE_MS
    // A test alert checks delivery, so it goes out even while alerts are off:
    // an admin tests before switching them on. It is admin-only and capped.
    const isKindOn =
      row.kind === "test" ||
      (settings.enabled === true && settings.kinds?.[row.kind] !== false)
    const message = formatAdminMessage(row.kind, row.payload ?? {})
    const isCapped = alertsLeft.has(row.kind) && alertsLeft.get(row.kind)! <= 0

    // Once an alert is handled (sent, skipped or failed for good) its payload,
    // a member's name and email, is wiped: the outbox must not keep personal
    // data of accounts that may later be deleted. Pending rows keep it only
    // until they are handled or go stale.
    if (isStale || !isKindOn || !message || isCapped) {
      await supabase
        .from("admin_notifications")
        .update({ status: "skipped", payload: {} })
        .eq("id", row.id)
        .eq("status", "pending")
        // Same compare-and-swap as the claim below: a row another run has
        // already claimed must not have its payload wiped under its send.
        .eq("attempts", row.attempts)
      summary.skipped++
      continue
    }
    if (!configured) continue

    // Claim the row before sending: a compare-and-swap on `attempts` lets only
    // one of two overlapping drains win, so the loser skips instead of sending
    // the same alert twice.
    const attempts = row.attempts + 1
    const { data: claimed, error: claimError } = await supabase
      .from("admin_notifications")
      .update({ attempts })
      .eq("id", row.id)
      .eq("status", "pending")
      .eq("attempts", row.attempts)
      .select("id")
    if (claimError) {
      console.error(`Claiming ${row.id} failed: ${claimError.message}`)
      continue
    }
    if (!claimed?.length) continue

    const telegram = formatTelegramMessage(row.kind, row.payload ?? {})
    const card = formatAlertCard(row.kind, row.payload ?? {})
    let image: Uint8Array | undefined
    if (telegram && card && isTelegramConfigured() && cardsRendered < MAX_CARDS_PER_RUN) {
      cardsRendered++
      try {
        image = await renderAlertCard({ ...card, at: new Date(row.created_at) })
      } catch (renderError) {
        // The text alert still goes out; only the picture is lost.
        console.error(`Alert card for ${row.id} not rendered:`, renderError)
      }
    }
    const result = await sendAdminAlert(
      message,
      telegram ? { ...telegram, image } : undefined
    )
    if (result.ok) {
      const { error: sentError } = await supabase
        .from("admin_notifications")
        .update({
          status: "sent",
          sent_at: new Date().toISOString(),
          payload: {},
          // Set when one channel failed but another delivered; the admin log
          // shows it next to the "sent" status.
          last_error: result.warning?.slice(0, 500) ?? null,
        })
        .eq("id", row.id)
      // The message is out, so this is only logged: retrying would resend it.
      // The claim already counted an attempt, which bounds any repeat.
      if (sentError) {
        console.error(`Marking ${row.id} sent failed: ${sentError.message}`)
      }
      summary.sent++
      if (alertsLeft.has(row.kind)) {
        alertsLeft.set(row.kind, alertsLeft.get(row.kind)! - 1)
      }
      continue
    }

    const isFinal = !result.retryable || attempts >= MAX_ATTEMPTS
    console.error(`Admin notification ${row.id} (${row.kind}): ${result.error}`)
    const { error: retryError } = await supabase
      .from("admin_notifications")
      .update({
        last_error: result.error.slice(0, 500),
        status: isFinal ? "failed" : "pending",
        ...(isFinal ? { payload: {} } : {}),
      })
      .eq("id", row.id)
    if (retryError) {
      console.error(`Recording failure of ${row.id} failed: ${retryError.message}`)
    }
    isFinal ? summary.failed++ : summary.retry++

    // A throttled or failing provider will fail the rest of the batch too, and
    // each try would burn an attempt; stop and leave the others pending.
    if (result.retryable) break
  }

  return json(summary)
})

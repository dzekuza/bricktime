// Telegram bot webhook: lets the admin answer a community post or comment from
// Telegram. Two steps, both driven by the alert from send-admin-notifications:
//   1. the admin taps "Atsakyti" -> the bot asks for the answer (force reply);
//   2. the admin replies to that prompt -> the answer is posted as a comment.
//
// Telegram calls this with no Supabase JWT, so verify_jwt is off (config.toml)
// and the call is authenticated by the secret token set with setWebhook. Only
// the configured admin chat is obeyed. Always answers 200 once authenticated:
// a non-200 makes Telegram redeliver the update, which would post a reply twice.
//
// Env: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, TELEGRAM_WEBHOOK_SECRET,
//      TELEGRAM_REPLY_SUBSCRIBER_ID (the admin's own subscribers.id, which the
//      reply is posted as; it must be an admin account so the reply does not
//      alert the admin about itself).

import { createClient } from "https://esm.sh/@supabase/supabase-js@2"
import { callTelegram } from "../_shared/telegram.ts"
import {
  cleanAuthorName,
  MAX_REPLY_LENGTH,
  parseUpdate,
  quoteMemberText,
  refLine,
} from "../_shared/telegram-reply.ts"

const ok = () => new Response("ok")

// Constant-time, so the secret cannot be guessed byte by byte.
function sameSecret(given: string, expected: string): boolean {
  const a = new TextEncoder().encode(given)
  const b = new TextEncoder().encode(expected)
  let diff = a.length ^ b.length
  for (let i = 0; i < b.length; i++) diff |= (a[i] ?? 0) ^ b[i]
  return diff === 0
}

const say = (chatId: string, text: string, extra: Record<string, unknown> = {}) =>
  callTelegram("sendMessage", {
    chat_id: chatId,
    text,
    disable_web_page_preview: true,
    ...extra,
  })

Deno.serve(async (req) => {
  const secret = Deno.env.get("TELEGRAM_WEBHOOK_SECRET")
  const chatId = Deno.env.get("TELEGRAM_CHAT_ID")
  if (!secret || !chatId) {
    return new Response("not configured", { status: 503 })
  }
  const given = req.headers.get("x-telegram-bot-api-secret-token") ?? ""
  if (req.method !== "POST" || !sameSecret(given, secret)) {
    return new Response("unauthorized", { status: 401 })
  }

  let update: unknown
  try {
    update = await req.json()
  } catch {
    return ok()
  }
  const parsed = parseUpdate(update, chatId)
  if (parsed.kind === "ignore") return ok()
  if (parsed.kind === "stray") {
    await say(
      parsed.chatId,
      "ℹ️ Kad atsakytum nariui, po įrašo paspausk „💬 Atsakyti“, o tada atsakyk (Reply) į boto žinutę."
    )
    return ok()
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  )

  const { data: target, error: targetError } = await supabase
    .from("feed_items")
    // The key is named because feed_likes gives subscribers a second route
    // from feed_items, which PostgREST rejects as an ambiguous embed.
    .select("id, parent_id, body, subscribers!feed_items_subscriber_id_fkey(name)")
    .eq("id", parsed.feedItemId)
    .maybeSingle()

  if (parsed.kind === "tap") {
    await callTelegram("answerCallbackQuery", { callback_query_id: parsed.callbackId })
    if (targetError || !target) {
      if (targetError) console.error("Reply target read failed:", targetError.message)
      await say(parsed.chatId, "⚠️ Įrašas nerastas (gal ištrintas).")
      return ok()
    }
    const author = cleanAuthorName(
      (target.subscribers as { name?: string } | null)?.name
    )
    const quote = quoteMemberText(target.body ?? "", 200)
    await say(
      parsed.chatId,
      `💬 Atsakymas ${author}:\n„${quote}“\n\nParašyk atsakymą į šią žinutę.\n${refLine(parsed.feedItemId)}`,
      {
        // Threaded under the alert it belongs to, and force_reply makes the
        // app open the answer already addressed to this prompt.
        ...(parsed.alertMessageId
          ? {
              reply_parameters: {
                message_id: parsed.alertMessageId,
                allow_sending_without_reply: true,
              },
            }
          : {}),
        reply_markup: {
          force_reply: true,
          input_field_placeholder: "Tavo atsakymas…",
        },
      }
    )
    return ok()
  }

  // parsed.kind === "answer"
  const replyAs = Deno.env.get("TELEGRAM_REPLY_SUBSCRIBER_ID")
  if (!replyAs) {
    console.error("TELEGRAM_REPLY_SUBSCRIBER_ID is not set")
    await say(parsed.chatId, "⚠️ Atsakymų paskyra nesukonfigūruota.")
    return ok()
  }
  if (targetError || !target) {
    if (targetError) console.error("Reply target read failed:", targetError.message)
    await say(parsed.chatId, "⚠️ Įrašas nerastas (gal ištrintas).")
    return ok()
  }
  if (parsed.text.length > MAX_REPLY_LENGTH) {
    await say(
      parsed.chatId,
      `⚠️ Per ilgas atsakymas (${parsed.text.length}/${MAX_REPLY_LENGTH}). Paspausk „Atsakyti“ dar kartą ir sutrumpink.`
    )
    return ok()
  }

  // Threads are one level deep: a reply to a reply joins the same thread.
  const { error: insertError } = await supabase.from("feed_items").insert({
    subscriber_id: replyAs,
    type: "comment",
    body: parsed.text,
    parent_id: target.parent_id ?? target.id,
  })
  if (insertError) {
    console.error("Posting the Telegram reply failed:", insertError.message)
    await say(parsed.chatId, "⚠️ Nepavyko paskelbti atsakymo. Bandyk dar kartą.")
    return ok()
  }
  await say(parsed.chatId, "✅ Atsakymas paskelbtas.")
  return ok()
})

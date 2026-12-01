// Telegram Bot API sender for admin alerts. Needs no phone number, template or
// approval: create a bot with @BotFather, message it once, and put the bot
// token and your chat id in TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID.

import type { SendResult } from "./whatsapp.ts"

const API_URL = "https://api.telegram.org"
const REQUEST_TIMEOUT_MS = 10_000

export function isTelegramConfigured(): boolean {
  return Boolean(
    Deno.env.get("TELEGRAM_BOT_TOKEN") && Deno.env.get("TELEGRAM_CHAT_ID")
  )
}

// The token is part of the request URL, and a failed fetch puts that URL in its
// error message. These errors are logged and stored where an admin can read
// them, so the token must never survive into them.
const redact = (text: string, token: string) =>
  text.split(token).join("[token]")

// A link button opens a URL; a callback button reports `callback_data` (at most
// 64 bytes) to the bot's webhook when tapped.
export type TelegramButton =
  | { text: string; url: string }
  | { text: string; callback_data: string }

export type TelegramRich = {
  html: string
  buttons?: TelegramButton[]
  // A PNG card (alert-card.ts); the html becomes its caption.
  image?: Uint8Array
}

async function post(
  token: string,
  body: Record<string, unknown>
): Promise<Response> {
  return await fetch(`${API_URL}/bot${token}/sendMessage`, {
    method: "POST",
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
}

const inlineKeyboard = (buttons: TelegramRich["buttons"]) =>
  buttons?.length
    ? { inline_keyboard: [buttons] }
    : null

async function postPhoto(
  token: string,
  chatId: string,
  rich: TelegramRich & { image: Uint8Array }
): Promise<Response> {
  const form = new FormData()
  form.append("chat_id", chatId)
  form.append(
    "photo",
    new Blob([rich.image as Uint8Array<ArrayBuffer>], { type: "image/png" }),
    "alert.png"
  )
  form.append("caption", rich.html)
  form.append("parse_mode", "HTML")
  const markup = inlineKeyboard(rich.buttons)
  if (markup) form.append("reply_markup", JSON.stringify(markup))
  return await fetch(`${API_URL}/bot${token}/sendPhoto`, {
    method: "POST",
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    body: form,
  })
}

// With `rich`, the alert goes out as an image card (when one is given) or as
// HTML (bold, links, link buttons). Each step falls back to the next simpler
// one if Telegram rejects it (400: a bad image, markup or button, since the
// chat id is valid or the plain send would fail too), ending in plain text, so
// an alert is never lost to a formatting problem.
export async function sendTelegramAlert(
  message: string,
  rich?: TelegramRich
): Promise<SendResult> {
  const token = Deno.env.get("TELEGRAM_BOT_TOKEN")
  const chatId = Deno.env.get("TELEGRAM_CHAT_ID")
  if (!token || !chatId) {
    return { ok: false, retryable: false, error: "Telegram is not configured" }
  }

  try {
    const plain = {
      chat_id: chatId,
      text: `BRICKTIME: ${message}`,
      disable_web_page_preview: true,
    }
    const sendHtml = (rich: TelegramRich) =>
      post(token, {
        chat_id: chatId,
        text: rich.html,
        parse_mode: "HTML",
        disable_web_page_preview: true,
        ...(inlineKeyboard(rich.buttons)
          ? { reply_markup: inlineKeyboard(rich.buttons) }
          : {}),
      })
    let res = rich?.image
      ? await postPhoto(token, chatId, { ...rich, image: rich.image })
      : rich
        ? await sendHtml(rich)
        : await post(token, plain)
    if (rich?.image && res.status === 400) res = await sendHtml(rich)
    if (rich && res.status === 400) res = await post(token, plain)
    if (res.ok) return { ok: true }
    // Rate limits and server errors are worth another try; a bad token or
    // chat id (401, 403, 400) would fail the same way forever.
    return {
      ok: false,
      retryable: res.status === 429 || res.status >= 500,
      error: redact(`${res.status} ${await res.text()}`, token),
    }
  } catch (error) {
    return {
      ok: false,
      retryable: true,
      error: redact(
        `Request failed: ${error instanceof Error ? error.message : String(error)}`,
        token
      ),
    }
  }
}

// Any other Bot API method (answerCallbackQuery, a force-reply prompt, ...).
// Never throws, and the token never survives into the returned error.
export async function callTelegram(
  method: string,
  body: Record<string, unknown>
): Promise<{ ok: true } | { ok: false; error: string }> {
  const token = Deno.env.get("TELEGRAM_BOT_TOKEN")
  if (!token) return { ok: false, error: "Telegram is not configured" }
  try {
    const res = await fetch(`${API_URL}/bot${token}/${method}`, {
      method: "POST",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
    if (res.ok) return { ok: true }
    return { ok: false, error: redact(`${res.status} ${await res.text()}`, token) }
  } catch (error) {
    return {
      ok: false,
      error: redact(
        `Request failed: ${error instanceof Error ? error.message : String(error)}`,
        token
      ),
    }
  }
}

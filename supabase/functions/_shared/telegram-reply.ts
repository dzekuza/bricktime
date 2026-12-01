// Parsing for the Telegram webhook: which Telegram update is a tap on a Reply
// button, and which is the admin's typed answer to our prompt. Pure, so it is
// tested without Telegram or a database.

const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}"
const CALLBACK_RE = new RegExp(`^reply:(${UUID})$`)
// Anchored to the last line: the prompt quotes a member's comment above it, and
// a comment containing "ref:<other id>" must not be able to pick the target.
const REF_RE = new RegExp(`(?:^|\\n)ref:(${UUID})$`)

// The most a reply may be; the community page has no longer comment either.
export const MAX_REPLY_LENGTH = 1000

type TelegramUpdate = {
  callback_query?: {
    id?: string
    data?: string
    message?: { message_id?: number; chat?: { id?: number } }
  }
  message?: {
    text?: string
    chat?: { id?: number }
    reply_to_message?: { text?: string; from?: { is_bot?: boolean } }
  }
}

export type ParsedUpdate =
  | {
      kind: "tap"
      chatId: string
      callbackId: string
      feedItemId: string
      alertMessageId?: number
    }
  | { kind: "answer"; chatId: string; feedItemId: string; text: string }
  // Text from the admin chat that is not an answer to our prompt (typed
  // without replying, or a reply to the alert itself): the bot says how to reply.
  | { kind: "stray"; chatId: string }
  | { kind: "ignore" }

// The reference the prompt carries, so an answer maps back to its comment with
// no state to store.
// Member text shown in the prompt; "ref:" is broken so it can never read as a
// reference, even to a future, looser parser.
export const defangRef = (text: string) => text.replace(/ref:/gi, "ref\u200b:")

// The prompt goes out as plain text, where Telegram makes anything link-shaped
// tappable. A member's words and name are untrusted, so dots between letters,
// "://" and "@" are broken up (the alert card does the same for its excerpt),
// which stops a hostile comment becoming a phishing link in the admin chat.
export const quoteMemberText = (text: string, max: number) =>
  defangRef(
    text
      .normalize("NFKC")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, max)
      .replace(/(\p{L}|\p{N})\.(?=\p{L}|\p{N})/gu, "$1[.]")
      .replace(/:\/\//g, ":[//]")
      .replace(/@/g, "@\u200b")
  )

// Letters, digits, spaces and apostrophes only, as in the alert: no dot, colon
// or slash can survive in a name.
export const cleanAuthorName = (value: unknown) =>
  (typeof value === "string"
    ? value
        .normalize("NFKC")
        .replace(/[^\p{L}\p{M}\p{N} '’ʼ-]/gu, "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 40)
    : "") || "nario"

export const refLine = (feedItemId: string) => `ref:${feedItemId}`

export function parseUpdate(update: unknown, allowedChatId: string): ParsedUpdate {
  const { callback_query: tap, message } = (update ?? {}) as TelegramUpdate

  if (tap) {
    const chatId = String(tap.message?.chat?.id ?? "")
    const feedItemId = CALLBACK_RE.exec(tap.data ?? "")?.[1]
    if (chatId !== allowedChatId || !feedItemId || !tap.id) return { kind: "ignore" }
    return {
      kind: "tap",
      chatId,
      callbackId: tap.id,
      feedItemId,
      alertMessageId: tap.message?.message_id,
    }
  }

  if (message) {
    const chatId = String(message.chat?.id ?? "")
    const prompt = message.reply_to_message
    const feedItemId = REF_RE.exec(prompt?.text ?? "")?.[1]
    const text = message.text?.trim()
    if (chatId !== allowedChatId || !text) return { kind: "ignore" }
    if (prompt?.from?.is_bot && feedItemId) {
      return { kind: "answer", chatId, feedItemId, text }
    }
    // Commands (/start, ...) are not answers and need no hint.
    return text.startsWith("/") ? { kind: "ignore" } : { kind: "stray", chatId }
  }

  return { kind: "ignore" }
}

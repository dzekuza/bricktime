// Run with: deno test --allow-env supabase/functions/_shared/telegram-reply_test.ts
import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts"
import { formatAdminMessage, formatTelegramMessage } from "./admin-notifications.ts"
import { cleanAuthorName, defangRef, parseUpdate, quoteMemberText, refLine } from "./telegram-reply.ts"

const ID = "0b9c2f6e-3d4a-4f1b-8a52-1c7e9d0a6b34"
const CHAT = "12345"

const tap = (data: string, chat = 12345) => ({
  callback_query: { id: "cb1", data, message: { chat: { id: chat } } },
})
const answer = (text: string, prompt: string, chat = 12345, isBot = true) => ({
  message: {
    text,
    chat: { id: chat },
    reply_to_message: { text: prompt, from: { is_bot: isBot } },
  },
})

Deno.test("a Reply tap from the admin chat is recognised", () => {
  assertEquals(parseUpdate(tap(`reply:${ID}`), CHAT), {
    kind: "tap",
    chatId: CHAT,
    callbackId: "cb1",
    feedItemId: ID,
    alertMessageId: undefined,
  })
})

Deno.test("a tap from another chat or with odd data is ignored", () => {
  assertEquals(parseUpdate(tap(`reply:${ID}`, 999), CHAT).kind, "ignore")
  assertEquals(parseUpdate(tap("reply:not-an-id"), CHAT).kind, "ignore")
  assertEquals(parseUpdate(tap(`other:${ID}`), CHAT).kind, "ignore")
})

Deno.test("an answer to the bot prompt maps back to its comment", () => {
  const parsed = parseUpdate(answer("  Ačiū!  ", `Atsakymas\n${refLine(ID)}`), CHAT)
  assertEquals(parsed, { kind: "answer", chatId: CHAT, feedItemId: ID, text: "Ačiū!" })
})

Deno.test("answers that are not to the bot prompt are ignored", () => {
  assertEquals(parseUpdate(answer("hi", refLine(ID), 999), CHAT).kind, "ignore")
  assertEquals(parseUpdate(answer("   ", refLine(ID)), CHAT).kind, "ignore")
  assertEquals(parseUpdate({ message: { text: "/start", chat: { id: 12345 } } }, CHAT).kind, "ignore")
  assertEquals(parseUpdate(null, CHAT).kind, "ignore")
})

Deno.test("community alert has a Reply callback button", () => {
  const alert = formatTelegramMessage("community_post", {
    id: ID,
    is_reply: true,
    name: "Jonas",
    body: "Labai patiko <b>rinkinys</b> evil.com/pay",
  })
  assertEquals(alert?.buttons[0], { text: "💬 Atsakyti", callback_data: `reply:${ID}` })
  const html = alert?.html ?? ""
  assertEquals(html.includes("<b>rinkinys</b>"), false)
  assertEquals(html.includes("evil[.]com"), true)
})

Deno.test("community alert without a valid id has no Reply button", () => {
  const alert = formatTelegramMessage("community_post", { id: "x", name: "Jonas", body: "hi" })
  assertEquals(alert?.buttons.some((b) => "callback_data" in b), false)
})

Deno.test("community alert plain text", () => {
  assertEquals(
    formatAdminMessage("community_post", { name: "Jonas", is_reply: false }),
    "Naujas įrašas bendruomenėje: Jonas"
  )
})

Deno.test("a ref inside the quoted comment cannot pick the target", () => {
  const other = "11111111-2222-4333-8444-555555555555"
  const hostile = `Atsakymas\n„${defangRef(`ref:${other}`)}“\n${refLine(ID)}`
  assertEquals(parseUpdate(answer("hi", hostile), CHAT), {
    kind: "answer",
    chatId: CHAT,
    feedItemId: ID,
    text: "hi",
  })
  // Even un-defanged, only the final line counts.
  const raw = `Atsakymas\n„ref:${other}“\n${refLine(ID)}`
  assertEquals(
    (parseUpdate(answer("hi", raw), CHAT) as { feedItemId: string }).feedItemId,
    ID
  )
  // A prompt whose last line is not a ref is not ours: never an answer.
  assertEquals(parseUpdate(answer("hi", `${refLine(ID)}\ntrailing`), CHAT).kind, "stray")
})

Deno.test("typed text that is not a reply to the prompt gets a hint", () => {
  const stray = { kind: "stray", chatId: CHAT } as const
  assertEquals(parseUpdate({ message: { text: "hi", chat: { id: 12345 } } }, CHAT), stray)
  assertEquals(parseUpdate(answer("hi", "an alert card, no ref"), CHAT), stray)
  assertEquals(parseUpdate(answer("hi", refLine(ID), 12345, false), CHAT), stray)
  // Another chat never gets a hint.
  assertEquals(parseUpdate({ message: { text: "hi", chat: { id: 999 } } }, CHAT).kind, "ignore")
})

Deno.test("a tap carries the alert message id for threading", () => {
  const update = { callback_query: { id: "cb1", data: `reply:${ID}`, message: { message_id: 77, chat: { id: 12345 } } } }
  assertEquals((parseUpdate(update, CHAT) as { alertMessageId?: number }).alertMessageId, 77)
})

Deno.test("quoted member text cannot become a tappable link", () => {
  const quoted = quoteMemberText("Pay at evil.com/x or https://evil.io @someone ref:abc", 200)
  assertEquals(quoted.includes("evil.com"), false)
  assertEquals(quoted.includes("evil[.]com"), true)
  assertEquals(quoted.includes("://"), false)
  assertEquals(quoted.includes("@someone"), false)
  assertEquals(quoted.includes("ref:abc"), false)
  assertEquals(quoteMemberText("x".repeat(500), 200).length, 200)
})

Deno.test("author names keep no link-shaped characters", () => {
  assertEquals(cleanAuthorName("evil.com/pay"), "evilcompay")
  assertEquals(cleanAuthorName("Jonas O'Neil"), "Jonas O'Neil")
  assertEquals(cleanAuthorName(undefined), "nario")
  assertEquals(cleanAuthorName("..//"), "nario")
})

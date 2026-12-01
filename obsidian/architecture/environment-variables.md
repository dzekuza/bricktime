---
tags: [architecture]
updated: 2026-12-01
---

# Environment Variables

Names only. Sources: `.env.example` (names), `import.meta.env` in `src/`, `Deno.env.get` in `supabase/functions/`. `.env*` files were not opened.

## Rules

- Secrets are **server-only**: edge function secrets via `Deno.env`, never `VITE_*`.
- Never hardcode URLs or keys in source.
- `.env.example` must stay in sync with the table below (see gaps).
- Never log or print an env var value.
- The `.env*` files are edited by the project owner, not by agents.

## Variables

| Name | Scope | Required | Purpose / where read |
|------|-------|----------|---------|
| `VITE_SUPABASE_URL` | client | yes | `src/lib/supabase.ts` and one more use in `src/` |
| `VITE_SUPABASE_ANON_KEY` | client | yes | `src/lib/supabase.ts` |
| `VITE_GA_MEASUREMENT_ID` | client | optional | `src/lib/analytics.ts` |
| `VITE_META_PIXEL_ID` | client | optional | `src/lib/analytics.ts`; **missing from `.env.example`** |

Note (`e9881a6`): the GTM container id and Omnisend brand id are not env vars; they are constants in `src/lib/analytics.ts` (`GTM_CONTAINER_ID`, `OMNISEND_BRAND_ID`), public ids moved there from `index.html`.

| `VITE_GEOAPIFY_KEY` | client | optional | `src/lib/geoapify.ts`; address search disabled when unset; exposed in the bundle, restrict the key by domain in Geoapify. `.env.example` not read on this run: TODO: unknown whether listed |
| `VITE_SITE_ACCESS_CODE` | client | optional | `src/hooks/useSiteAccess.ts`, coming-soon gate; bundled into the client, so a soft gate, not a secret |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | server (edge, injected) | yes | every edge function |
| `SUPABASE_SERVICE_ROLE_KEY` | server | yes | 20 functions (admin writes) |
| `STRIPE_SECRET_KEY` | server | yes | all Stripe functions, `stripe-webhook`; also `get-checkout-value` (`index.ts:8`, `8b7e9f9`, PR #229, merged as `5ed6f66`), its only env var |
| `STRIPE_WEBHOOK_SECRET` | server | yes | `stripe-webhook` |
| `VITE_STRIPE_PUBLISHABLE_KEY` | client | needed for the on-page Apple Pay / Google Pay button (hidden when unset); must match the environment of `STRIPE_SECRET_KEY` | `src/lib/stripe.ts` |
| `CHECKOUT_RETURN_ORIGINS` | server | optional, comma-separated; default `https://www.bricktime.lt,https://bricktime.lt`. Origins a wallet checkout may return to | `_shared/stripe-elements.ts` |
| `OMNISEND_API_KEY` | server | yes | `omnisend-subscribe`, `stripe-webhook`, `omnisend-sync-catalog` |

Note (`b56db97`): new admin-only function `sync-subscription-invoices` reads `STRIPE_SECRET_KEY` (`index.ts:6`), `SUPABASE_URL` + `SUPABASE_ANON_KEY` (`:38-39`, to check the caller's admin claim) and `SUPABASE_SERVICE_ROLE_KEY` (`:51`, to read `subscribers` and write `subscription_invoices`). No new variable names.

Note (`b9b7277`, branch `feat/admin-sales-boardui`): new admin-only function `admin-sales` reads `STRIPE_SECRET_KEY` (`index.ts:7`), `SUPABASE_URL` + `SUPABASE_ANON_KEY` (`:73-74`, caller's admin claim) and `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` (`:92-93`, reads `plans` and `merch_orders`). No new variable names.

Note (`e7bc43d`): `omnisend-subscribe` also reads `SUPABASE_URL` + `SUPABASE_ANON_KEY` (`omnisend-subscribe/index.ts:46-47`, to read the caller's session for the registration opt-in) and `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` (`:208-209`, to stamp `newsletter_synced_at`).
| `GEMINI_API_KEY` | server | needed for the admin assistant (503 "not configured" when unset) | `admin-assistant-chat/index.ts:47` |
| `GEMINI_CHAT_MODEL` | server | optional, default in code | `admin-assistant-chat/index.ts:16` |
| `ADMIN_SITE_URL` | server | optional, default `https://www.bricktime.lt/admin/` | `admin-invite/index.ts:25` |
| `LP_API_BASE`, `LP_USERNAME`, `LP_PASSWORD` | server | yes | `_shared/lpexpress.ts` (`LP_USERNAME`/`LP_PASSWORD` read through the `env()` helper, not a literal `Deno.env.get`) |
| `LP_SENDER_*` (NAME, EMAIL, PHONE, STREET, BUILDING, LOCALITY, POSTCODE, COUNTRY, FLAT) | server | yes | sender party in `_shared/lpexpress.ts` |
| `LP_RETURN_TERMINAL_ID` | server | optional; unset = returns go T2H to the door (warning logged) | BRICKTIME's LP EXPRESS locker id; `createReturnLabel` in `_shared/lpexpress.ts` sends returns locker → locker (T2T) to it |
| `GA4_PROPERTY_ID`, `GSC_SITE_URL`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` | server | yes for admin analytics | `get-analytics` |
| `ADMIN_WHATSAPP_TO` | server | required for WhatsApp alerts | `_shared/whatsapp.ts:24` |
| `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` | server | required for the Meta provider | `_shared/whatsapp.ts:33` |
| `WHATSAPP_PROVIDER` | server | optional; else Twilio when `TWILIO_ACCOUNT_SID` is set, otherwise Meta | `_shared/whatsapp.ts:18` |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_WHATSAPP_FROM` | server | required for the Twilio provider; `TWILIO_CONTENT_SID` optional | `_shared/whatsapp.ts:27,123-125` |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | server | required for Telegram alerts (rows stay pending when no channel is configured) | `_shared/telegram.ts:12` |
| `SITE_URL` | server | optional, default `https://www.bricktime.lt`; base URL the alert card fetches its fonts from (`4ac4f30`, branch-only) | `_shared/alert-card.ts:57` |
| `WHATSAPP_TEMPLATE_NAME`, `WHATSAPP_TEMPLATE_LANG` | server | optional (defaults `admin_alert`, `lt`) | `_shared/whatsapp.ts:108-109` |

Listed in `.env.example` but not read by any code found: `DATABASE_URL`, `VERCEL_OIDC_TOKEN`. Read by code but not in `.env.example`: `VITE_META_PIXEL_ID`, `GA4_PROPERTY_ID`, `GSC_SITE_URL`, `GOOGLE_SERVICE_ACCOUNT_*`, `LP_SENDER_FLAT`, `LP_SENDER_COUNTRY`.

## Access

No typed accessor. Client reads `import.meta.env.VITE_*` directly; functions call `Deno.env.get("NAME")!`. Add a name in both the secret store and `.env.example`, and the owner sets the value.

## Related
[[api-architecture]] · [[tech-stack]] · [[integrations]]

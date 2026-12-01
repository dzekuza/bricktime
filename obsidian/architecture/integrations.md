---
tags: [architecture, integrations]
updated: 2026-12-01
---

# Integrations

External services, the module that talks to each, env var names and webhooks. Module links: [[codebase-map]]. Names only; no values.

| Service | Used for | Module | Env var names |
|---|---|---|---|
| Supabase | Auth, Postgres, RLS, edge functions, pg_cron + vault, auth email templates | whole app; client `src/lib/supabase.ts` | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` |
| Stripe | subscriptions, one-off Checkout (merch, gift cards, penalties, door-delivery fees from `_shared/courier.ts`: rental and Mystery Box €10, merch €5, subscription door-delivery add-on €10/month since `a40a368`, except Legenda (`mega`), which includes door delivery; courier fee incl. Mystery Box requests via `create-mystery-courier-checkout`, metadata `type: mystery_courier`; checkout is idempotent per user and 10-minute bucket, return URLs are allow-listed, refused payments are refunded and recorded in `rejected_checkout_sessions`), invoices, portal, schedules, 21% inclusive VAT, `locale: "lt"` | Billing functions, One-off checkouts, Stripe webhook, `_shared/` | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` |
| LP Express (Unisend) | parcel lockers, shipping and return labels, tracking, cancel | LP Express module | `LP_API_BASE`, `LP_USERNAME`, `LP_PASSWORD`, `LP_SENDER_*`, optional `LP_RETURN_TERMINAL_ID` (return labels T2T to BRICKTIME's locker; unset = T2H to the door, `41dd4a0`) |
| Omnisend | waitlist contacts (tag `coming-soon`), newsletter opt-in at registration (tag `registered`, since `0e3a761`), `subscription started` event that triggers the welcome email ([[welcome-email]]) | `omnisend-subscribe`, `stripe-webhook` (`pushOmnisendEvent`), `omnisend-sync-catalog` (catalogue), all through `_shared/omnisend.ts` | `OMNISEND_API_KEY` |
| WhatsApp (Meta Cloud API or Twilio) | admin alerts for 12 kinds (members, subscriptions, failed payments, orders, requests, gift cards, reviews, test) through template `admin_alert` ("BRICKTIME: {{1}}") on Meta (Graph `v21.0`) or Twilio; provider picked by `WHATSAPP_PROVIDER` or presence of `TWILIO_ACCOUNT_SID`. Not live yet: Meta app, template and secrets pending (from status, 2026-11-22, unverified) | Admin notifications (`_shared/whatsapp.ts`, fan-out in `_shared/alert-channels.ts`) | `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `ADMIN_WHATSAPP_TO`, optional `WHATSAPP_TEMPLATE_NAME`, `WHATSAPP_TEMPLATE_LANG`, `WHATSAPP_PROVIDER`, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_WHATSAPP_FROM`, `TWILIO_CONTENT_SID` |
| Telegram Bot API | second admin-alert channel; an alert counts as sent when either channel delivers. Since PR #213 (`ef8e785`): `sendPhoto` with a PNG card rendered in the edge function (satori + resvg wasm from cdn.jsdelivr.net, fonts fetched from the storefront's `/fonts/`), fallback to `sendMessage` | Admin notifications (`_shared/telegram.ts`, `_shared/alert-card.ts`) | `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`; `SITE_URL` for card fonts |
| Google Gemini | admin AI assistant text turns; key stays server side | `admin-assistant-chat` | `GEMINI_API_KEY`, optional `GEMINI_CHAT_MODEL` |
| Stripe Express Checkout Element (Apple Pay / Google Pay) | on-page wallet button for merch and new subscriptions | `WalletCheckout`, `_shared/stripe-elements.ts` | `VITE_STRIPE_PUBLISHABLE_KEY`, `CHECKOUT_RETURN_ORIGINS` |
| Google Analytics 4 and Search Console | admin analytics (server read through a service account) | `get-analytics` | `GA4_PROPERTY_ID`, `GSC_SITE_URL`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` |
| GA4, GTM, Meta Pixel and Omnisend web tracking (browser) | page views (Omnisend `$pageViewed` for automations); GA events `purchase` and `sign_up` since `ea23ef0` (also queued for the Pixel; `purchase` uses the Stripe Checkout Session id as `transaction_id` since `1441ce2`; since `8b7e9f9` (PR #229, merged to main as `5ed6f66`; not on branch `feat/admin-article-rich-editor`) `purchase` carries the charged `value`, read from Stripe by edge function `get-checkout-value`, and goes to Meta as standard `Purchase` with `eventID` for dedup (only when the value is known, `9b92eb0`; Stripe read counts only settled sessions), `sign_up` as `CompleteRegistration`, everything else as `trackCustom`); all loaded only after consent `all` since `e9881a6` (GTM and Omnisend were in `index.html` before) | `src/lib/analytics.ts`, `ConsentContext` | `VITE_GA_MEASUREMENT_ID`, `VITE_META_PIXEL_ID`; GTM container id and Omnisend brand id are source constants, no env var |
| Vercel | hosting of the SPA and `/admin` rewrite | `vercel.json` | none read by code (`VERCEL_OIDC_TOKEN` is in `.env.example` only) |
| Geoapify | address autocomplete in the profile dialog (browser call to `api.geoapify.com/v1/geocode/autocomplete`, per-country filter); key is bundled into the client | `src/lib/geoapify.ts` | `VITE_GEOAPIFY_KEY` (optional; feature off when unset) |
| Google Fonts / Maps | fonts in `src/index.css`, map link in Contacts | UI | none |

## Webhooks and inbound calls

| Direction | Route | Caller | Notes |
|---|---|---|---|
| in | `stripe-webhook` (Supabase function URL) | Stripe | `verify_jwt = false` (`supabase/config.toml:65`); events `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `customer.subscription.created/updated/deleted`, `invoice.paid`, `invoice.created` (since `9956244`, in HEAD as `ca6b5d8`, PR #210: spends the member's gift card balance on draft renewal invoices; the live endpoint is subscribed to it, checked 2026-11-30), `invoice.upcoming` (Omnisend reminder event, amount now net of gift card balance), `invoice.payment_failed` (admin alert plus Omnisend event) |
| out | Stripe `subscriptions.retrieve`, `invoices.list` (`status: paid`, 24 per subscription) | `sync-subscription-invoices` (admin "Sync payments" button) | since `b56db97`: backfills `subscription_invoices`; `stripe-webhook` `invoice.paid` writes the same rows for new payments. The live `stripe-webhook` was not redeployed with this change (from session-log 2026-12-01, unverified), so until it is, new payments appear only after a sync. Since PR #231 (merged as `e60362c`) a `resource_missing` error on `subscriptions.retrieve` skips that subscription (returned in `skipped`) instead of failing the run and is logged with `console.warn` |
| in (cron) | `process-plan-changes` | pg_cron | header `x-cron-secret` compared with `public.cron_secrets` (`name = 'plan_changes'`); the `cron.schedule` call is not in migrations: TODO: unknown |
| in (cron) | `send-admin-notifications` | pg_cron job of the same name, every 20 s since `20261123140000_admin_notifications_every_20s.sql` (was every minute) | `supabase/migrations/20261122120000_admin_notifications.sql`; service-role JWT from vault secret `service_role_key`; function checks `role = service_role` |
| in (cron) | `lpexpress-sync` | pg_cron job `lpexpress-delivery-sync`, every 30 min | `supabase/migrations/20260707192807_lpexpress_delivery_activation.sql:25`; URL taken from vault secret `project_url` |
| out | `https://api.omnisend.com/api/...` with header `Omnisend-Version: 2026-03-15` (moved off deprecated `/v5`, which shuts down 2027-06-30) | `_shared/omnisend.ts` `omnisendFetch`; callers `omnisend-subscribe`, `stripe-webhook`, `omnisend-sync-catalog` (`/products`, categories) | |
| out | LP Express API at `LP_API_BASE` | `_shared/lpexpress.ts` | token fetched in `getToken` |
| out | `https://graph.facebook.com/v21.0/<phone number id>/messages` | `_shared/whatsapp.ts` | template message; 429 and 5xx are retried |
| out | Omnisend events `subscription payment upcoming`, `subscription payment failed` | `stripe-webhook` | `pushOmnisendEvent`; a rate limit (429) or server error (5xx) returns 500 so Stripe retries; other 4xx are logged and the webhook still returns 200 |
| out | Stripe `invoices.list` (`status: paid`), `checkout.sessions.list` (`status: complete`), with `created >= now - days` | `admin-sales` (admin `/sales` page) | since `b9b7277` (branch `feat/admin-sales-boardui`, PR #232; merge as `502a1a6` per [[changelog]], not in local refs, unverified): reads the ledger live from Stripe on each page load, no table written; same `STRIPE_SECRET_KEY` |
| out | Stripe API | every Stripe function | `stripe@14.21.0`, API `2024-06-20`; wallet sessions use API `2026-11-18.endive` (`_shared/stripe-elements.ts:8`) |

Merch cart (2026-11-19): `create-merch-checkout` now sends several Stripe line items per session; `checkout.session.completed` still reaches `handleMerchCheckout` (stripe-webhook `index.ts:171`), which writes `merch_order_items` via `record_merch_cart_order`. No new env vars found in the diff.

## Not found in code
Shopify, Klaviyo, Resend, Hostinger: no references in `src/` or `supabase/functions/`.

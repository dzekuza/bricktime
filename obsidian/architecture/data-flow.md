---
tags: [architecture]
updated: 2026-12-01
---

# Data Flow

How state and data move through the app. Module detail: [[codebase-map]].

## Server data

There is no server rendering. Pages call `supabase.from(...)` / `.rpc(...)` from the browser under RLS. Most-read tables: `subscribers`, `gift_cards`, `orders`, `products`, `feed_items`, `coupons`, `plans`, `home_content`. CMS-like tables (`home_content`, `faq_items`, `legal_pages`, `page_headers`, `home_testimonials`, `home_marquee_items`, `home_how_it_works_steps`) feed the landing and legal pages through small hooks. `articles` (PR #216, `a35429c`) feeds the landing articles section and the `/straipsniai` list and article pages through `useArticles` and `Article.tsx`. Views: `public_stats`, `product_availability`, `leaderboard`, `user_profile_view`, `community_feed`, `public_profiles`.

## Client data

No TanStack Query. Each hook fetches in `useEffect` and keeps its own state. The subscriber row is shared through `SubscriptionsContext`.

## Client state

- Session: `AuthContext`. Subscriber row and plans: `SubscriptionsContext` (`useSubscriptions`). Budget: `useCredits` (RPC `used_credits`, `held_brick_value` on the server).
- Consent: `ConsentContext` (loads GA4 and Meta Pixel only after consent).
- Anonymous likes: `localStorage` through `src/lib/anonSession.ts`.

## Money flow (the one flow that crosses modules)

1. Page → `create-checkout` / `change-subscription` / one-off checkout function (JWT) → Stripe session.
2. Browser is redirected to Stripe (`window.location.assign(data.url)`, e.g. `src/pages/Subscribe.tsx:191`).
3. Stripe → `stripe-webhook` → database (and Omnisend event).
4. Page returns and runs `waitForSubscriberBilling` until the row shows the new state; `Account.tsx` then refetches the whole subscriber row (fix of 2026-11-18, see [[session-log]]).
5. Gift card balance (`793ff1f`; in HEAD as `ca6b5d8`, PR #210): checkout functions hold a card and pass the discounted cents as session metadata `giftCardCents`; the webhook spends that amount with RPC `spend_gift_card` (ledger `gift_card_transactions`, idempotent on `ref`); `change-subscription` spends only what the swap needs and credits Stripe customer balance; renewals draw on the remaining balance in `invoice.created`. The first spend binds the card to that account.
6. Paid amounts (`b56db97`): `invoice.paid` → `stripe-webhook` → `saveSubscriptionInvoice` → `subscription_invoices` (one row per Stripe invoice: paid, subtotal, discount, customer-balance credit). Admin "Sync payments" → `sync-subscription-invoices` backfills the same rows from Stripe. Admin Subscribers, Dashboard MRR and plan breakdown read the latest row per member through `fetchLastPayments` and fall back to the plan price.
7. pg_cron → `process-plan-changes` applies scheduled plan changes and cancellations; `lpexpress-sync` (every 30 min) advances order status from tracking.

## Realtime

`src/pages/Community.tsx` uses a Supabase channel (`rg '\.channel\('`). Details not read: TODO: unknown.

## Forms

No React Hook Form or Zod; forms use local state. Validation of codes and prices is repeated server-side (`change-subscription` never trusts the client preview).

## Loading / error / empty

Edge function errors are read with `readFunctionError` (`src/lib/function-error.ts`). A shared skeleton component: TODO: unknown.

## Related
[[system-overview]] · [[api-architecture]] · [[integrations]]

Password reset (`4e558c2`; in HEAD as `fe9e912`, PR #209): `AuthForm` forgot mode → RPC `account_exists` (anon, yes/no) → on `false` an inline error, otherwise `supabase.auth.resetPasswordForEmail` → email link to `/nustatyti-slaptazodi`. See [[codebase-map]].

Tracking scripts (`e9881a6`): cookie banner → `ConsentContext` (cookie `bricktime_cookie_consent`) → on `all` the loaders in `src/lib/analytics.ts` inject GA4, GTM, Meta Pixel and the Omnisend web snippet; route changes call `trackPageview`. Before consent no third-party tag loads (nothing is left in `index.html`). Since `ea23ef0`: Stripe return URL → `usePurchaseTracking` → `trackEvent("purchase")`; registration → `trackEvent("sign_up")`; events wait in a queue until GA loads, admin `get-analytics` reads them as GA4 `keyEvents`. Since `8b7e9f9` (PR #229, merged to main as `5ed6f66`; not on branch `feat/admin-article-rich-editor`): for returns with a Checkout Session id and no value in the URL, `usePurchaseTracking` → `get-checkout-value` → Stripe `checkout.sessions.retrieve` → `value` on the event; in-place plan changes carry the confirmed quote as `value_cents` in the return URL; `trackEvent` sends `purchase` to the Pixel as Meta `Purchase`. Since `9b92eb0`: `get-checkout-value` counts only settled sessions (`payment_status` `paid`/`no_payment_required`), URL `value_cents` is ignored when a `session_id` is present, and a `purchase` without value goes to the Pixel as `trackCustom`, never as a €0 `Purchase`.

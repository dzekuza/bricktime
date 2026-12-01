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
6. pg_cron → `process-plan-changes` applies scheduled plan changes and cancellations; `lpexpress-sync` (every 30 min) advances order status from tracking.

## Realtime

`src/pages/Community.tsx` uses a Supabase channel (`rg '\.channel\('`). Details not read: TODO: unknown.

## Forms

No React Hook Form or Zod; forms use local state. Validation of codes and prices is repeated server-side (`change-subscription` never trusts the client preview).

## Loading / error / empty

Edge function errors are read with `readFunctionError` (`src/lib/function-error.ts`). A shared skeleton component: TODO: unknown.

## Related
[[system-overview]] · [[api-architecture]] · [[integrations]]

Password reset (`4e558c2`; in HEAD as `fe9e912`, PR #209): `AuthForm` forgot mode → RPC `account_exists` (anon, yes/no) → on `false` an inline error, otherwise `supabase.auth.resetPasswordForEmail` → email link to `/nustatyti-slaptazodi`. See [[codebase-map]].

Tracking scripts (`e9881a6`): cookie banner → `ConsentContext` (cookie `bricktime_cookie_consent`) → on `all` the loaders in `src/lib/analytics.ts` inject GA4, GTM, Meta Pixel and the Omnisend web snippet; route changes call `trackPageview`. Before consent no third-party tag loads (nothing is left in `index.html`).

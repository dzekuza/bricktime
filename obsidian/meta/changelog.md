---
tags: [meta, changelog]
updated: 2026-12-05
---

# Changelog

Chronological log of notable changes to the project. Newest first.

## 2026-12-05 — rental keywords on the home page (not merged)

- **Added:** `components/RentalLinks.tsx`.
- **Changed:** home hero, how-it-works and FAQ headings use "nuoma"; `home_content` updated in the live database.

## 2026-12-05 — faster home page (not merged)

- **Added:** `StorageImage`, `lib/storage-image.ts`, `lib/readable-color.ts`, `useFirstInteraction`.
- **Changed:** promo video loads after the first interaction; plan card text falls back to brand ink when contrast is below 4.5:1; avatars 240 px; `BricolageGrotesque.woff2` subset to Latin and Latin Extended.

## 2026-12-02 — architecture docs sync (`c43de4e` → `ebf212f`)

- **Docs:** `createShelfScene` click handler ignores clicks not on the canvas; no interface change. Updated [[codebase-map]].

## 2026-12-02 — architecture docs sync (`0e56fe3` → `c43de4e`)

- **Docs:** `ShelfStage` focus-reveal of keyboard set links. Updated [[codebase-map]], [[storefront-pages]].

## 2026-12-02 — architecture docs sync (`6d82a22` → `0e56fe3`)

- **Docs:** shelf review fixes (hook signatures, nullable `value`, plan gate in `useCatalogSize`). Updated [[codebase-map]], [[storefront-pages]], [[deepening-candidates]] #24.

## 2026-12-01 — architecture docs sync (`6b8bd04` → `6d82a22`)

- **Docs:** new `/lentyna` 3D shelf page (hooks, components, `src/lib/shelf/`, `three` dependency). Updated [[codebase-map]], [[storefront-pages]], [[tech-stack]], [[folder-structure]]; added [[deepening-candidates]] #24.

## 2026-12-01 — architecture docs sync (`0b09eb4` → `6b8bd04`)

- **Docs:** `Archive` scroll/filter restore on Back (`sessionStorage` `scroll-state:/rinkiniai`) and the `App` scroll-to-top exception. Updated [[codebase-map]], [[storefront-pages]].

## 2026-12-01 — architecture docs sync (`f1df1e9` → `0b09eb4`)

- **Docs:** one admin commit: `Products` `Booked` column from `product_availability`. Updated [[codebase-map]], [[admin-module]].

## 2026-12-01 — architecture docs sync (`9a5f8fd` → `f1df1e9`)

- **Docs:** two admin review-fix commits (nav badge aliases, sidebar badge styling) and a second in-place edit of the `customers_overview` view. Updated [[codebase-map]].

## 2026-12-01 — architecture docs sync (`1486fc9` → `9a5f8fd`)

- **Docs:** admin review-fix commit (charts, Customers sheet, MissingPartsPanel `onResolved`) and `customers_overview` view edit. Updated [[codebase-map]], [[admin-module]], [[database-module]].

## 2026-12-01 — architecture docs sync (`51548c5` → `1486fc9`)

- **Docs:** admin sidebar unseen badges (`useNavBadges`, `NotificationsProvider`). Updated [[codebase-map]], [[admin-module]].

## 2026-12-01 — architecture docs sync (`0940cb9` → `839c883`)

- **Docs:** admin Customers page (was Subscribers) and view `customers_overview`, Reviews and Missing Parts folded into tabs, Articles cards, BoardUI chart cards, new route redirects. Updated [[codebase-map]], [[admin-module]], [[database-module]], candidate #23 in [[deepening-candidates]], [[README]] index. PR #232 merge as `502a1a6` now confirmed locally.

## 2026-12-01 — architecture docs sync (`e60362c` → `0940cb9`)

- **Docs:** admin Sales page and `admin-sales` edge function (branch `feat/admin-sales-boardui`, PR #232). Updated [[codebase-map]], [[admin-module]], [[billing-edge]], [[integrations]], [[environment-variables]], new candidate #22 in [[deepening-candidates]], [[README]] index.

## 2026-12-01 — admin Sales page

- **Admin (PR #232 → `502a1a6`):** new `/sales` page listing all paid Stripe payments by type with next charge date; `admin-sales` edge function (v2 live); every admin list table restyled with BoardUI (checkbox, sort chevrons, pagination at 25 rows); Gift Cards removed from the sidebar.

## 2026-12-01 — architecture docs sync (`daaa75a` → `e60362c`)

- **Docs:** PR #231 merged as `e60362c`; `sync-subscription-invoices` now logs each skipped subscription (`console.warn`). Updated [[codebase-map]], [[billing-edge]], [[integrations]], line ref in [[deepening-candidates]], [[README]] index.

## 2026-12-01 — architecture docs sync (`c777608` → `daaa75a`)

- **Docs:** `sync-subscription-invoices` skips `resource_missing` subscriptions and returns `skipped` (PR #231, not merged): rows in [[codebase-map]], [[billing-edge]], [[integrations]]; line ref fixed in [[deepening-candidates]]; [[README]] index.

## 2026-12-01 — architecture docs sync (`9b92eb0` → `c777608`)

- **Docs:** [[admin-module]] rows for the article rich text editor (`ArticleBodyEditor`, `ArticleEditorToolbar`, `toCleanArticleHtml`, `/articles` route); [[codebase-map]] sync note and Articles note; PR #229 marks changed from "unmerged" to "merged as `5ed6f66`" in [[codebase-map]], [[billing-edge]], [[storefront-shared]], [[integrations]], [[data-flow]], [[environment-variables]], [[deepening-candidates]].

## 2026-12-01 — architecture docs sync (`8b7e9f9` → `9b92eb0`)

- **Docs:** [[codebase-map]], [[billing-edge]], [[storefront-shared]], [[integrations]], [[data-flow]], [[deepening-candidates]] #21 updated for the PR #229 fix commit: settled-only `get-checkout-value`, URL value only without session, no €0 Meta `Purchase`.

## 2026-12-01 — architecture docs sync (`78addc1` → `8b7e9f9`)

- **Docs:** [[codebase-map]], [[billing-edge]], [[storefront-shared]], [[integrations]], [[environment-variables]], [[data-flow]], [[deepening-candidates]] updated for PR #229 (unmerged): `get-checkout-value`, purchase `value`, Meta `Purchase`/`CompleteRegistration` mapping; new candidate #21.

## 2026-12-01 — architecture docs sync (`b56db97` → `78addc1`)

- **Docs:** [[codebase-map]], [[admin-module]], [[deepening-candidates]] updated for PR #228 (admin only): BoardUI `StatCards` replaces local KPI cards on nine admin screens; vendored kit listed; page line numbers refreshed; new candidate #20.

## 2026-12-01 — architecture docs sync (`69eaeb9` → `b56db97`)

- **Docs:** [[codebase-map]], [[billing-edge]], [[database-module]], [[admin-module]], [[data-flow]], [[integrations]], [[environment-variables]], [[deepening-candidates]] updated for PR #227: table `subscription_invoices`, `_shared/subscription-invoice.ts`, `invoice.paid` saves paid invoices, `sync-subscription-invoices`, admin `fetchLastPayments` / "Last paid" / "Sync payments"; webhook line numbers shifted; new candidate #19.

## 2026-12-01 — architecture docs sync (`1441ce2` → `69eaeb9`)

- **Docs:** [[codebase-map]], [[fulfilment-edge]], [[admin-module]] updated for PR #226 merged: `get-analytics` runs GA4 reports in parallel, new `fetchChannels` returns `null` on failure; admin "Kanalai" table shows an unavailable message; `DataTable` `emptyMessage` prop.

## 2026-12-01 — architecture docs sync (`ea23ef0` → `1441ce2`)

- **Docs:** [[codebase-map]], [[storefront-shared]], [[fulfilment-edge]], [[admin-module]], [[integrations]], [[deepening-candidates]] updated for `e3fbe1a` (PR #225 merged) and `1441ce2`: Stripe `session_id` as GA `transaction_id`, Pixel event queue, `get-analytics` channels report and admin "Kanalai" table, `fetchPlanPricing` `null` on error, `formatEuro`.

## 2026-12-01 — architecture docs sync (`cb78259` → `ea23ef0`)

- **Docs:** [[codebase-map]], [[storefront-shared]], [[fulfilment-edge]], [[admin-module]], [[data-flow]], [[integrations]], [[deepening-candidates]] updated for PR #224 and `ea23ef0` (PR #225): `usePurchaseTracking`, `sign_up` event, GA event queue, `get-analytics` `keyEvents`, admin dashboard paid-only counts and annual pricing.

## 2026-12-01 — architecture docs sync (`e00451c` → `cb78259`)

- **Docs:** [[codebase-map]] synced to `origin/main` `cb78259`: `PlanFitConfigurator` no longer caps the set list at 60 (PR #223).

## 2026-12-01 — architecture docs sync (`4af3431` → `e00451c`)

- **Docs:** [[codebase-map]] and [[fulfilment-edge]] synced to `e00451c`: free merch courier for active Legenda members (`hasFreeMerchCourier`, server check in `create-merch-checkout`); [[deepening-candidates]] #12 evidence extended.

## 2026-12-01 — architecture docs sync (`9ad4832` → `4af3431`)

- **Docs:** [[codebase-map]] synced to `4af3431` (`fix/merch-locker-checkout`); [[fulfilment-edge]] `create-merch-checkout` row refreshed (locker note only on hosted sessions, line numbers, `MerchCartSection` caller); slug migration path updated to `20261201151807`.

## 2026-12-01 — architecture docs sync (`a870a93` → `9ad4832`)

- **Docs:** [[codebase-map]] synced to `9ad4832` (`feat/admin-articles`); admin `removeCoverFromStorage` now deletes a cover only when no article still uses it.

## 2026-12-01 — architecture docs sync (`62cdfbd` → `a870a93`)

- **Docs:** [[codebase-map]] synced to `a870a93`; the Legenda comparison migration `20261201130000` is now committed (content unchanged).

## 2026-12-01 — architecture docs sync (`bdaf2ea` → `62cdfbd`)

- **Docs:** [[codebase-map]] synced to `62cdfbd` (admin cover drops ignored while saving) and noted the uncommitted data migration `20261201130000_legenda_comparison_12000.sql`.

## 2026-12-01 — architecture docs sync (`e0d9e61` → `bdaf2ea`)

- **Docs:** [[codebase-map]] sync note (HEAD on `chore/legenda-migration-and-vault-notes`, admin articles editor branch-only) and migration note for `20261201002739_legenda_12000_pieces.sql`.

## 2026-12-01 — architecture docs sync (`bc6d7b6` → `e0d9e61`)

- **Docs:** [[codebase-map]] admin article editor race fixes (`e0d9e61`); [[deepening-candidates]] #18 line refs.
## 2026-12-01 — admin article body rich text editor

- **Admin:** article body field is a Tiptap WYSIWYG editor with an HTML source tab; the body is still one HTML string with the same tags. Loading an article leaves it untouched; an edit in Write normalises the HTML and drops tags the editor does not support (branch `feat/admin-article-rich-editor`).

## 2026-12-01 — architecture docs sync (`d62de39` → `bc6d7b6`)

- **Docs:** [[codebase-map]] admin articles writer (`bbed73b`), `articles_slug_format` check and safe-slug guards in `postbuild-seo.mjs` (`bc6d7b6`), Articles rows no longer branch-only (PR #216 `a35429c`); [[deepening-candidates]] #18 (slug rule in three places).

## 2026-12-01 — architecture docs sync (`8a614f3` → `d62de39`)

- **Docs:** [[codebase-map]] Articles and SEO rows: `LOAD_ERROR_TEXT`, `useArticles` `hasError`, strict articles fetch in `postbuild-seo.mjs`, `/straipsniai/:slug` SPA rewrite.

## 2026-12-01 — architecture docs sync (`a0b1a47` → `8a614f3`)

- **Docs:** [[codebase-map]] synced to `8a614f3` (branch `fix/courier-fee-and-t2t-returns`, forked from `85860f3`, behind `origin/main`): articles blog rows under Pages, SEO and Database; [[data-flow]] lists `articles`.

## 2026-12-01 — articles (blog)

- **Added:** `articles` table + `/straipsniai` list and `/straipsniai/<title-slug>` pages, landing teaser section, sitemap/prerender entries. Table live (migrations `20261201002121`, `20261201002125`); code uncommitted.

## 2026-11-30 — architecture docs sync (`4ac4f30` → `a0b1a47`)

- **Docs:** [[codebase-map]] thirteenth sync note and store-rules migration note; [[decisions-from-chat]] agreed store terms row. Only code change: data-only migration `20261130220000`.

## 2026-11-30 — store rules match agreed terms (PR #214, `d75ec5f`)

- **Content:** store rules 4.5, 4.6, 5.7, 5.8, 5.11 rewritten to the agreed gift card and plan change terms (migration `20261130220000`).

## 2026-11-30 — Telegram admin alerts as image cards (PR #213, `ef8e785`)

- **Backend:** admin alerts render as branded PNG cards and go to Telegram via `sendPhoto`; text fallbacks kept.

## 2026-11-30 — architecture docs sync to `4ac4f30`

- **Docs:** [[codebase-map]] synced to `4ac4f30` (branch `feat/telegram-image-alerts`): consent gating merged as PR #212 (`c96413d`, same code as `e9881a6`); Telegram admin alerts as PNG cards (`alert-card.ts`, `formatAlertCard`, `sendPhoto`) branch-only. Also [[integrations]], [[environment-variables]] (`SITE_URL`), [[deepening-candidates]] #4.

## 2026-11-30 — gift card balance (PR #210, `ca6b5d8`)

- **Backend:** `gift_cards.balance_cents`, ledger `gift_card_transactions`, `spend_gift_card` / `refund_gift_card_spend` / `get_my_gift_cards` (migration `20261130150000`); checkouts, plan change and renewals (`invoice.created`) spend the balance.
- **Frontend:** account gift card tile shows the balance.

## 2026-11-30 — architecture docs sync to `e9881a6`

- **Docs:** [[codebase-map]] synced to `e9881a6` (branch `fix/consent-gate-trackers`): PRs #209, #210, #211 now in HEAD, branch-only caveats lifted; tracker gating (GTM + Omnisend web loaded after consent from `analytics.ts`); gift card list via `get_my_gift_cards`. Also [[data-flow]], [[integrations]], [[environment-variables]], [[deepening-candidates]] #13/#17.

## 2026-11-30 — architecture docs sync to `12cda3f`

- **Docs:** [[codebase-map]] synced to `12cda3f` (branch `fix/release-date-rental-guard`): `apply_member_rental_rules` now refuses rentals before `release_date` (early access kept); `account_exists` rows flagged branch-only. [[data-flow]], [[deepening-candidates]] #13 update.

## 2026-11-30 — architecture docs sync to `4e558c2`

- **Docs:** [[codebase-map]] synced to `4e558c2` (branch `feat/reset-account-not-found`): RPC `account_exists` + `AuthForm` reset check; missing-parts note now in HEAD (`66efc54`); gift card balance rows flagged as branch-only (PR #210 not in HEAD). [[data-flow]], [[deepening-candidates]] #16 file note.

## 2026-11-30 — architecture docs sync to `793ff1f`

- **Docs:** [[codebase-map]] synced to `793ff1f` (branch `feat/gift-card-balance`): gift card balance (migration `20261130150000`, RPCs `spend_gift_card` / `refund_gift_card_spend` / `get_my_gift_cards`, webhook `invoice.created`); [[integrations]], [[data-flow]], [[deepening-candidates]] #17.

## 2026-11-30 — architecture docs sync to `ac8b9e5`

- **Docs:** [[codebase-map]] synced to `ac8b9e5` (branch `feat/missing-parts-charge`): store rules migration now in HEAD via `b0b5ab8`; note on the admin "Missing parts" penalty writer; [[deepening-candidates]] #16 added.

## 2026-11-30 — architecture docs sync to `fd6f495`

- **Docs:** [[codebase-map]] synced to `fd6f495` (branch `feat/discount-code-scope`): discount code scope (`coupons.applies_to_*`, `couponAppliesTo` in both runtimes); [[deepening-candidates]] #15 added; [[decisions-from-chat]] one row.

## 2026-11-30 — architecture docs sync to `c1d774d`

- **Docs:** [[codebase-map]] synced from `0969447` to `c1d774d`: release gating from PR #203 (`isProductReleased`, `useSubscriberPlan`) marked as in HEAD, store rules data migration `20261130130000_store_rules_lawyer_text.sql`; [[deepening-candidates]] #13 updated.

## 2026-11-30 — store rules with the lawyers' text (PR #206, `b0b5ab8`)

- **Content:** `legal_pages.store_rules` replaced by `El. parduotuvės taisyklės_BRICKTIME.docx` verbatim, one paragraph per numbered point (migration `20261130130000_store_rules_lawyer_text.sql`).

## 2026-11-30 — architecture docs sync to `0969447`

- **Docs:** [[codebase-map]] synced from `e7bc43d` to `0969447`: `LegalParagraph` (legal pages list rendering), privacy intro hidden when empty, data migration `20261130120000_privacy_policy_lawyer_text.sql`.

## 2026-11-30 — privacy policy with the lawyers' text (PR #205, `30eaa15`)

- **Content:** `legal_pages.privacy_policy` replaced by `Privatumo politika_BRICKTIME.docx` verbatim (migration `20261130120000_privacy_policy_lawyer_text.sql`); cookie tables the lawyers left as XXXX filled from the site's real cookies.
- **Frontend:** `LegalParagraph` renders a body paragraph of "• " lines as a list (both legal pages); privacy intro hidden when empty.

## 2026-11-30 — architecture docs sync to `e7bc43d`

- **Docs:** `codebase-map` (newsletter subscribe moved from `AuthForm` to `AuthContext` after email confirmation; `omnisend-subscribe` reads the session and stamps `newsletter_synced_at`), `environment-variables`, `deepening-candidates` #14 update.

## 2026-11-30 — architecture docs sync to `6e3fecc`

- **Docs:** `codebase-map` (newsletter opt-in: `NewsletterOptIn`, `AuthForm`, `omnisend-subscribe` `source`; `c4569a8` rows marked branch-only), `integrations`, `environment-variables`, `deepening-candidates` #13 update and #14.

## 2026-11-30 — architecture docs sync to `c4569a8`

- **Docs:** `codebase-map` (`useSubscriberPlan`, `isProductReleased`, release-gating note), `deepening-candidates` #13 (release gating in five callers, two rules).

## 2026-11-26 — architecture docs sync to `a40a368`

- **Docs:** `codebase-map` (`MERCH_COURIER_FEE`/`_CENTS` €5, `HOME_DELIVERY_MONTHLY_FEE`/`HOME_DELIVERY_FEE_CENTS` €10/month, cookie banner, "Naujiena" badge, line refs), `integrations`, `data-flow`, `decisions-from-chat`, `deepening-candidates` #12.

## 2026-11-26 — architecture docs sync to `41dd4a0`

- **Docs:** `codebase-map` (courier fee constants, `COURIER_FEE_CENTS` row, T2T return-label row, `_shared/lpexpress.ts` line numbers, branch-divergence note), `integrations` (`LP_RETURN_TERMINAL_ID`), `deepening-candidates` #12.

## 2026-11-24 — architecture docs sync to `1f5986c`

- **Docs:** `synced_commit` only; the sole code change is a Tailwind alignment tweak in `Checkout.tsx` (`38cae7e`, `items-start` to `items-center`), no module or interface change.

## 2026-11-24 — architecture docs sync to `aabc136`

- **Docs:** `synced_commit` only; the sole code change is a Gvozdovic Studios credit link in `Footer.tsx`.

## 2026-11-24 — architecture docs sync to `b67c533`

- **Docs:** `codebase-map` app-shell note on the blocking cookie banner; `synced_commit` `b67c533`.

## 2026-11-24 — architecture docs sync to `7e8286f`

- **Docs:** `codebase-map` (routes, cart/wallet/slug note, `_shared` rows, admin-only functions, migrations), `integrations`, `environment-variables`, `deepening-candidates` (#10, #11). `admin/` app and chats not read on this automated run.

## 2026-11-23 — Apple Pay / Google Pay button (PR #177)

- **Added:** `@stripe/stripe-js` and `@stripe/react-stripe-js`; `WalletCheckout` on the merch cart and the new-subscription panel; `uiMode: "elements"` in `create-merch-checkout` and `create-checkout` (Stripe API `2026-11-18.endive` for those sessions); Apple domain file under `public/.well-known/`.

## 2026-11-22 — architecture docs sync to `872d51b`

- **Changed:** admin `defaultParcelSize` (plan-based parcel size preselect) added to the LP Express module row. Chats skipped by request.

## 2026-11-22 — architecture docs sync to `71d7f92`

- **Changed:** `lpexpress` `reset-label` action + admin `resetLabel`; `ProductCard` hover gallery; `cn()` knows `text-d-*`; Community leaderboard layout. Chats skipped by request.

## 2026-11-22 — architecture docs sync to `d7c8f36`

- **Changed:** map adds `/duk` FAQ search (`HelpPage` `isSearchable`), the Account help link, and the admin notifications bell (`f7ef331`). `Account.tsx` line refs re-checked (they had drifted by 24-52 lines). Chats skipped by request.

## 2026-11-22 — architecture docs sync to `db347f2`

- **Changed:** map covers the Mystery Box order bar, intro dialog, `usePendingMysteryOrder` and `src/lib/mystery-box.ts`. Route and Nav/Account line numbers re-checked against code (the route table was off by 3).

## 2026-11-22 — architecture docs sync to `3e89105`

- **Changed:** map updated for review fixes in `postbuild-seo.mjs` (FAQPage/Product JSON-LD, released-only products, merch images); `llms.txt` now says Briksiai.

## 2026-11-22 — SEO and AI-search readiness

- **Added:** `scripts/postbuild-seo.mjs` (per-route prerendered meta and fallback text, generated `sitemap.xml`, real `404.html`, Product and FAQPage JSON-LD in the static HTML), `public/llms.txt`, `lang="lt"`; `vercel.json` now lists app routes explicitly instead of a catch-all. Unreleased products are left out of the sitemap.

## 2026-11-22 — architecture docs incremental sync to `701c773`

- **Updated:** `codebase-map` (`synced_commit`; new section for the post-build SEO step, `<Seo>`, address search, `subscribers.country`). Chats and CRM skipped by request.

## 2026-11-22 — architecture docs incremental sync to `5c7c699`

- **Updated:** `codebase-map` (`synced_commit`, `SetPicker` row, Orders filters note). 24 files, all in `admin/`; no storefront or edge function change.

## 2026-11-22 — architecture docs incremental sync to `e9a06d2`

- **Updated:** `codebase-map` `synced_commit` only (1 style commit, `TableSection` heading weight; no interface change). Chats skipped.

## 2026-11-22 — architecture docs incremental sync to `c288866`

- **Updated:** `codebase-map` (admin heading/padding styling only; `synced_commit`). Chats skipped.

## 2026-11-22 — architecture docs incremental sync to `ecbc7a4`

- **Updated:** `codebase-map` (`DashboardTableSection` → shared `TableSection`, used by 5 admin pages; `synced_commit`). Chats skipped.

## 2026-11-22 — architecture docs incremental sync to `ee4769a`

- **Updated:** `codebase-map` (admin dashboard `*Card` components renamed to `*Table`/`DashboardTableSection`; `synced_commit`). Chats skipped.

## 2026-11-22 — architecture docs incremental sync to `3f8a7be`

- **Updated:** `codebase-map` (admin dashboard tables note; `synced_commit`). Chats skipped.

## 2026-11-22 — architecture docs incremental sync to `cde9034`

- **Updated:** `codebase-map` (admin sidebar logo asset note; `synced_commit`). Chats skipped.

## 2026-11-22 — architecture docs incremental sync to `0d690b7`

- **Updated:** `codebase-map` (admin `ChartDataTable`, `CardTitle` h2 note; `synced_commit`). Chats skipped.

## 2026-11-22 — architecture docs incremental sync to `7102182`

- **Updated:** `codebase-map` (admin form-error linking note; `synced_commit`). Chats skipped.

## 2026-11-22 — architecture docs incremental sync to `88a28bd`

- **Updated:** `codebase-map` (admin a11y primitives note; `synced_commit`). Chats skipped.

## 2026-11-22 — architecture docs incremental sync to `47444f1`

- **Updated:** `codebase-map` (admin notifications: 12 kinds, Telegram + Twilio channels, DB triggers, admin card and log; webhook line numbers), `integrations` (Twilio, Telegram), `environment-variables`, `deepening-candidates` (#8 raised, #9 duplicate migration timestamp). Chats skipped.

## 2026-11-22 — architecture docs incremental sync to `e96f83c`

- **Updated:** `codebase-map` (lib: geoapify, countries; ProfileEditDialog, AddressAutocomplete; db: `subscribers.country`), `integrations` (Geoapify), `environment-variables` (`VITE_GEOAPIFY_KEY`). Chats skipped.

## 2026-11-22 — architecture docs re-synced to `3f5a813` (branch check)

- **Updated:** `codebase-map` warning and synced_commit, `deepening-candidates` #8 evidence: sanitising commits are on `feat/whatsapp-admin-notifications`, not an ancestor of the checked-out HEAD. Chats skipped.

## 2026-11-22 — architecture docs synced to `2ee7b47`

- **Updated:** `codebase-map` (admin-notifications: HEAD vs working-tree sanitising divergence, synced_commit), `deepening-candidates` #8 evidence. Chats skipped (automated run).

## 2026-11-22 — architecture docs synced to `3f5a813`

- **Updated:** `codebase-map` (new Admin notifications module, webhook rows and line numbers, `invoice.upcoming`), `integrations`, `environment-variables` (WhatsApp names), `deepening-candidates` (#8). Chats skipped (automated run).

## 2026-11-22 — Telegram channel for admin alerts (stacked on the phase 2 PR)

- **Added:** `_shared/telegram.ts` (Bot API, plain text, no phone number or template) and `_shared/alert-channels.ts`, which sends each alert to every configured channel (WhatsApp and/or Telegram); an alert counts as sent when one channel accepted it (no delivery receipt is checked), and a failed second channel is shown as a note in the admin log. The bot token is redacted from every error. Admin card wording now says "Admin alerts".
- **Secrets:** `TELEGRAM_BOT_TOKEN` (from @BotFather) and `TELEGRAM_CHAT_ID`. No migration.

## 2026-11-22 — WhatsApp admin alerts: orders, forms, delivery check (stacked on PR #150)

- **Added:** DB triggers (migration `20261122130000`) queue alerts for merch orders, set rentals (one per cart), Mystery Box requests, return requests, the missing-part form, bought gift cards and product reviews; orders created by an admin do not alert. Caps on member-triggered kinds over a rolling 24 hours (not reset at midnight), extra index migration `20261122130100`. Admin card lists every kind and has a "Send test alert" button (sent even while alerts are off, capped at 10 per rolling 24 hours) plus the latest alerts with status. Verified on a scratch Postgres: apply, behaviour, rollback, reapply.
- **Not covered:** penalties paid, waitlist signups, community posts, and true delivery receipts (status `sent` means the provider accepted it).

## 2026-11-22 — WhatsApp admin alerts (PR #150)

- **Added:** outbox table `admin_notifications` (migration `20261122120000`), `subscribers` insert trigger, per-minute cron `send-admin-notifications`, edge function of the same name, `_shared/whatsapp.ts` (Meta Cloud API or Twilio), `_shared/admin-notifications.ts`, and `stripe-webhook` enqueues for subscription started, payment failed and cancelled. Admin Settings > Notifications card writes the `admin_whatsapp` site setting (off by default).
- **Secrets:** `ADMIN_WHATSAPP_TO` plus either `WHATSAPP_TOKEN`/`WHATSAPP_PHONE_NUMBER_ID` (Meta) or `TWILIO_ACCOUNT_SID`/`TWILIO_AUTH_TOKEN`/`TWILIO_WHATSAPP_FROM` (Twilio). Not merged or deployed yet.

## 2026-11-22 — architecture docs synced to `3d5f1be`

- **Updated:** `architecture/codebase-map.md` (`synced_commit` 3d5f1be). Only code change since `f3554ce`: admin favicon/title (`admin/index.html`, `admin/public/vite.svg`); no map facts changed. Chats skipped.

## 2026-11-20 — architecture docs synced to `f3554ce`

- **Updated:** `architecture/codebase-map.md` (`synced_commit` f3554ce). Only change since `ccd3b5d` was `OrderTracking.tsx` and `RentedOrderCard.tsx` label contrast (`text-ink/50` to `/60`); no map facts changed. Chats skipped.

## 2026-11-20 — architecture docs synced to `ccd3b5d`

- **Updated:** `architecture/codebase-map.md` (`synced_commit` ccd3b5d): `lpexpress-sync` now reads `eventDate` then `date` (#145 merged), so browser and edge function agree; countdown format `Nd Nh Nmin`. Other changes were styling only. Chats skipped.

## 2026-11-20 — architecture docs synced to `9b75241`

- **Updated:** `codebase-map.md` (`synced_commit` 9b75241): `OrderTracking` now reads `eventDate ?? date` and uses brand badge styles; `lpexpress-sync` still reads `date` only. Chats skipped.

## 2026-11-20 — architecture docs synced to `bbaacca`

- **Updated:** `codebase-map.md` (`synced_commit` bbaacca): `MerchCard` keeps 4:3 without an image; skeleton matches (`Merch.tsx:98,170`). Only code change since 68c7931. Chats skipped.

## 2026-11-20 — architecture docs synced to `68c7931`

- **Updated:** `architecture/codebase-map.md` (`synced_commit` 68c7931). Correction: `d3eaefa` (lpexpress-sync `eventDate`) lives on `fix/lp-sync-event-date`, not in this HEAD; the `lpexpress-sync` row now describes HEAD (`eventDate()` reads `date`, `:46`; `Deno.serve` `:57`). `MerchCard` image frame `aspect-[4/5]` / `md:aspect-[4/3]`. Chats skipped.

## 2026-11-20 — architecture docs synced to `d3eaefa`

- **Updated:** `architecture/codebase-map.md` (`synced_commit` d3eaefa; `lpexpress-sync` line ref and `eventDate` timestamp note; `LpTrackingEvent.eventDate` added in `_shared/lpexpress.ts`). Chats skipped.

## 2026-11-20 — architecture docs synced to `6ad2d2b`

- **Updated:** `architecture/codebase-map.md` (`synced_commit` 6ad2d2b; credits-reset rows no longer branch-only after PR #143 merge; `6ad2d2b` changed only merch card image ratio in `src/pages/Merch.tsx`). Chats skipped.

## 2026-11-20 — architecture docs synced to `357879a`

- **Updated:** `architecture/codebase-map.md` (`synced_commit` 357879a; credits-reset rows flagged branch-only; `357879a` only removed the merch card description in `src/pages/Merch.tsx`). Chats skipped.

## 2026-11-20 — architecture docs synced to `179d56d`

- **Updated:** `architecture/codebase-map.md` (credits reset at next charge: `useCreditsReset`, `CreditsResetNotice`, migration `20261121100000`). Chats skipped.

## 2026-11-20 — architecture docs synced to `b388322`

- **Updated:** `architecture/codebase-map.md` (`b388322` landed: rejected-session record, admin plan label, aria-pressed; stripe-webhook line refs refreshed). Chats skipped.

## 2026-11-20 — architecture docs synced to `f6d2c81`

- **Updated:** `architecture/codebase-map.md` (Mystery Box review fixes, `rejected_checkout_sessions`), `architecture/integrations.md`. Chats skipped.

## 2026-11-20 — architecture docs synced to `d985cd2`

- **Updated:** `architecture/codebase-map.md` (Mystery Box request flow), `architecture/integrations.md`. Chats skipped.

## 2026-11-20 — architecture docs synced to `7a7362c`

- **Updated:** `architecture/codebase-map.md`: `lpexpress-sync` unfamiliar-state logging, cron 60 s timeout, admin `SetPicker`. Chats skipped.

## 2026-11-20 — architecture docs synced to `03e2ea6`

- **Updated:** `architecture/codebase-map.md`: gate hook 5 s timeout, `site_settings` admin policies split per command. Chats skipped.

## 2026-11-20 — architecture docs synced to `de535e2`

- **Updated:** `architecture/codebase-map.md`: `site_settings` table and RLS, `useSiteGateEnabled`, admin `ComingSoonGateCard`. Chats and CRM skipped (automated run).

## 2026-11-20 — architecture docs synced to `e75e3cf`

- **Updated:** `architecture/codebase-map.md`: admin `CreateOrderDialog`, storefront Mystery Box blur (`MysteryLock`, `isMysteryHidden`), column `orders.is_mystery`. Chats and CRM skipped (automated run).

## 2026-11-20 — architecture docs synced to `10f692e`

- **Updated:** `architecture/codebase-map.md` lpexpress module (return size reuses outbound `orders.lp_parcel_size`; line numbers; admin prefill).

## 2026-11-20 — architecture docs synced to `6fe244d`

- **Updated:** `architecture/codebase-map.md` (lpexpress return sizing, `useProductRatings`/`RatingBadge`), `deepening-candidates.md` #6 note.

## 2026-11-20 — product shipping size

- **Added:** `products.shipping_size`, admin select, return label sized from it (`lpexpress` v14).

## 2026-11-19 — architecture docs sync (`48bf10a`)

- **Changed:** map for admin courier override + manual shipping code (`48bf10a`: `lpexpress` `set-tracking`, `deliveryMethod`) and merch quantity selector (`0f1ad3d`, PR #132); `synced_commit` `48bf10a`. Chats and CRM skipped (automated run).

## 2026-11-19 — architecture docs sync (`4492cd5`)

- **Changed:** map row for admin `OrderLabelCell` (`25f1161`, PR #131); `synced_commit` `4492cd5`. Chats and CRM skipped (automated run).

## 2026-11-19 — architecture docs sync (`f0a5ea7`)

- **Changed:** map: admin merch list item lines and rental "ordered together" label (`f842908`); `synced_commit` `f0a5ea7`. Chats and CRM skipped (automated run).

## 2026-11-19 — architecture docs sync (`a03770e`)

- **Changed:** map: `orders.cart_id` + index (migrations `20261119210000/210100`), cart grouping in admin Orders/OrderDetailSheet, merch item lines; `synced_commit` `a03770e`. Chats and CRM skipped (automated run).

## 2026-11-19 — architecture docs sync (`2f9b09a`)

- **Changed:** login moved from the Nav popover to the logged-out `Account` view (`AvatarLink`); map note added, `Account.tsx` line refs refreshed; `synced_commit` `2f9b09a`. Chats and CRM not read (automated run).

## 2026-11-19 — architecture docs sync (`52c4de3`)

- **Changed:** map branch note replaced by merge state (PRs #124, #125, #126 merged), LP Express line refs fixed, candidate #7 branch remark removed; `synced_commit` `52c4de3`. Chats and CRM not read (automated run).

## 2026-11-19 — product images converted to WebP

- **Changed:** product images in Storage resized to 1600 px WebP and `products` repointed (535 MB -> 16 MB); new admin and community uploads are resized the same way (PR #126). Originals kept for now; revert script in `supabase/rollbacks/`.

## 2026-11-19 — architecture docs sync (`1aaa744`, branch `perf/image-optimisation`)

- **Changed:** one note in the map for `1aaa744` (gallery upload fix, merch skeleton); `synced_commit` `1aaa744`. Chats and CRM not read.

## 2026-11-19 — architecture docs sync (`53383b4`, branch `perf/image-optimisation`)

- **Changed:** map gets `optimiseImage` and a branch-divergence note (`41678c5` is not an ancestor of HEAD); candidate #7 rewritten; `synced_commit` `53383b4`. Chats and CRM not read (automated run).

## 2026-11-19 — architecture docs sync (`7634f18..41678c5`)

- **Changed:** `codebase-map` (removed `optimiseImage`, cart round-3 notes, migrations applied), `deepening-candidates` #7 rewritten, `synced_commit` `41678c5`. Chats and CRM not read (automated run).

## 2026-11-19 — architecture docs sync (`fde922b..7634f18`)

- **Changed:** `codebase-map` lib table (+`optimiseImage`), `deepening-candidates` #7, `synced_commit` is `7634f18`. Source change: `perf: shrink uploaded images and lazy-load catalogue cards`. Chats and CRM not read (automated run).

## 2026-11-19 — architecture docs check (`a82d3e4..fde922b`)

- **Changed:** only `synced_commit` is now `fde922b`. Source changes were a type regeneration (adds `record_paid_courier_rentals`, already in the map) and a formatting/`Button` change in `ProfileEditDialog.tsx`; no module or interface changed. Chats and CRM not read (automated run).

## 2026-11-19 — architecture docs sync (carts, `a82d3e4`)

- **Changed:** `codebase-map` cart paragraph, `record_paid_courier_rentals`, `claim_rentals` redefinition, order_id index; deepening candidate 4 refreshed; `synced_commit` now `a82d3e4`. Chats and CRM not read (automated run).

## 2026-11-19 — architecture docs sync (LP parcels, `2677e36`)

- **Changed:** `codebase-map` lpexpress module (orderIds, size/weight, courierPickup, admin `ShipTogetherDialog`/`ParcelOptionsFields`); `synced_commit` now `2677e36`. Cart sections still describe the uncommitted working tree (branch `feat/merch-cart`, not in `2677e36` history). Chats not read.

## 2026-11-19 — architecture docs sync (`81f5a60`→`ba70986`)

- **Changed:** `codebase-map` (cart routes, contexts, `claim_rentals`, `record_merch_cart_order`), `deepening-candidates` #4, `decisions-from-chat`, `integrations`.

## 2026-11-19 — carts: several merch items per payment, several sets per claim

- **Changed:** merch cart (`/merch/krepselis`, one Stripe checkout with `items[]`, `merch_order_items`, `record_merch_cart_order`), set cart (`/rinkiniai/krepselis`, `claim_rentals` all-or-nothing RPC) and a €3 courier fee per cart (`record_paid_courier_rentals`). Migrations and functions are applied/deployed (see [[status]]); review-fix and index migrations (`20261119180000`, `20261119190000`) are applied too; payments are untested in Stripe test mode.

## 2026-11-19 — LP shipping: parcel size/weight and shared parcels

- **Changed:** admin can pick locker size / courier weight when generating a label and ship several of one customer's sets in one LP parcel (shared `lp_parcel_id`/`lp_barcode`); `cancel` applies to the whole parcel. Grouped returns not yet.

## 2026-11-18 — architecture docs incremental (automated, 6)

- **Changed:** vault only. `codebase-map.md` synced_commit `ba8c33b` → `81f5a60`: `CancelSubscriptionDialog`, `PlanChangeConfirm` breakdown, `useCredits` pruned, `used_credits` redefined (20261118120000), orphans deleted.
- **Open:** chats/CRM not read (skipped by instruction).

## 2026-11-18 — architecture docs incremental (automated, 5)

- **Changed:** vault only. `codebase-map.md` synced_commit `195f18a` → `ba8c33b`; Account plan buttons for members without a plan now go to `/subscribe`.
- **Open:** chats/CRM not read (skipped by instruction).

## 2026-11-18 — architecture docs incremental (automated, 4)

- **Changed:** vault only. `codebase-map.md` synced_commit `1186250` → `195f18a`; Pages note rewritten (plan changes moved from Account to Checkout, two orphan components); candidate 1 evidence updated.
- **Open:** chats/CRM not read (skipped by instruction).

This is a human-curated log — not a mirror of `git log`. Record _why_, not just
_what_; the diff already covers _what_.

## 2026-11-18 — architecture docs incremental (automated, 3)

- **Changed:** vault only. `codebase-map.md` synced_commit `1e55c31` → `1186250`; documented upgrade-to-checkout routing, plan-only checkout success URL, admin `fetchPlanPrices`.
- **Open:** chats/CRM not read (skipped by instruction).

## 2026-11-18 — architecture docs incremental sync (2)

- `codebase-map` synced to `1e55c31`: webhook re-reads the live subscription; `refreshProfile` memoised on user id.

## 2026-11-18 — architecture docs incremental sync

- `codebase-map` synced to `ec425ae`: added `VatNote` (price-includes-VAT note on 4 surfaces).

## 2026-11-18 — architecture docs first full pass

- Added `codebase-map`, `integrations`, `deepening-candidates`, `decisions-from-chat`; filled the five architecture notes from code at `9b4413c`. Chats not read.

## 2026-11-18 — admin cancel reaches Stripe, account page fixes

- Admin "Cancel subscription" now cancels the Stripe subscription through the new `admin-cancel-subscription` function; a status-only update left Stripe billing and blocked re-subscribing. `Account.tsx` now shows a fresh purchase without a reload and the payments-card plan button scrolls to the picker.

## 2026-11-16 — architecture docs refreshed to `a985f7f`

- Incremental run for PRs #111-#114: paid courier rental flow (`create-rental-courier-checkout`, `record_paid_courier_rental`, `usePaidCourierReturn`) added to [[billing-edge]], [[database-module]], [[storefront-shared]], [[storefront-pages]], [[integrations]], [[data-flow]]; merch VAT and gift-card default greeting noted; [[decisions-from-chat]] and [[deepening-candidates]] updated.

## 2026-11-16 — architecture docs generated

- First full architecture pass at `7e98519`: filled the five architecture notes and added [[codebase-map]] (with 6 module notes under `architecture/modules/`), [[integrations]], [[deepening-candidates]] and [[decisions-from-chat]]. Findings: schema drift (tables without CREATE), no `.env.example`, `process-plan-changes` cron not in migrations.

## 2026-11-13 — plan-change confirmation, Checkout locale

- Plan changes show what will be charged before it happens; the swapped subscription carries 21% VAT and invoices render in Lithuanian.
- Stripe Checkout sessions send `locale: "lt"`: Checkout writes its page language onto the customer, which was flipping invoices to English.

## 2026-11-10 — VAT, welcome email, merch delivery

- Subscription and plan-change invoices carry 21% inclusive VAT and render in Lithuanian; the price shown to customers is unchanged because prices were already gross.
- Merch got the same delivery model as subscriptions (terminal free, courier +3 EUR) and stores it on `merch_orders`.
- Landing "active sets" now counts copies (stock), not catalog rows.

## 2026-08-25 — vault initialised

- Project brain scaffolded from the shared `.project-brain` template: vault,
  root shims (`AGENTS.md` / `CLAUDE.md` / `.cursorrules`), and the three Claude
  Code hooks that keep this vault in sync.

## 2026-12-01 — architecture docs sync to `51548c5`

- `synced_commit` `839c883` → `51548c5`: `Rewards` tabbed page replaces `Achievements` + `Challenges` pages in [[admin-module]].

## 2026-12-02 — architecture docs sync to `21981aa`

- `synced_commit` `ebf212f` → `21981aa`: shelf rebuilt from bricks with a 3D side screen; [[storefront-pages]] shelf section updated.

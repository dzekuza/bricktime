---
tags: [architecture, deepening]
updated: 2026-12-01
---

# Deepening candidates

Friction only, no solutions. Method: improve-codebase-architecture (module, interface, depth, seam, adapter, leverage, locality, deletion test). Hot spots: `git log --since=90.days --name-only` at `9b4413c` (328 commits). Pick one to explore later.

## 1. Billing flow is split across pages, five functions, the webhook and SQL
- **Files:** `src/pages/Account.tsx` (56 touches in 90 days), `src/pages/Checkout.tsx` (30), `src/pages/Subscribe.tsx` (6), `supabase/functions/stripe-webhook/index.ts` (24), `change-subscription/index.ts` (20), `create-checkout/index.ts` (15), `create-merch-checkout` (17), `_shared/plan-schedule.ts`, `used_credits` and `held_brick_value` in SQL.
- **Problem:** The interface of "subscribe / change plan / apply code" is spread over three page modules that each call functions and then wait on the webhook (`waitForSubscriberBilling`). Callers must know the order (checkout → redirect → webhook → poll → refetch the whole row). As of `195f18a` Account's plan-change flow was moved into `Checkout.tsx` (Account −551 lines, Checkout +59), which concentrates callers; `PlanChangeSummary.tsx` and `DiscountCodeField.tsx` are now unreferenced. The 2026-11-18 fix (`Account.tsx` merged only `plan`/`home_delivery`, leaving `status` stale) is a locality failure: one rule, several places. Budget maths exists in SQL (`used_credits`, four definitions across migrations) and in `_shared/plan-schedule.ts` (`fitsWithinCredits`).
- **Deletion test:** deleting `waitForSubscriberBilling` would push its polling into every page (moves complexity, so it earns its keep); the pages' own copies of the post-purchase refetch logic would concentrate if they vanished.
- **Evidence:** commits `fix: refetch subscriber row after a Stripe plan redirect`, `fix: confirm plan change charge, add VAT...`; `src/lib/wait-for-subscriber.ts:19`; session-log 2026-11-18.
- **Strength:** Strong

## 2. Very large page modules with shallow interfaces
- **Files:** `src/pages/Checkout.tsx` 2145 lines, `Account.tsx` 1823, `Community.tsx` 1460, `Drop.tsx` 1013 (project rule: extract above ~150 lines).
- **Problem:** The interface of each page is a route, but the body holds data fetching, rules and presentation. Changes to claim rules, delivery options or plan change land in the same files again and again (top churn list). Callers of rules (budget, held value, availability) re-derive them locally.
- **Deletion test:** pages are entry points, so they cannot be deleted; their inner logic, if extracted, would concentrate behaviour that today is repeated across Checkout, Drop and Account (`useProductAvailability`, `getDisplayPlan` are already shared by three).
- **Evidence:** `wc -l src/pages`; churn counts above.
- **Strength:** Strong

## 3. One-off checkout functions repeat the same Stripe plumbing
- **Files:** `create-checkout`, `create-merch-checkout`, `create-gift-card-checkout`, `create-penalty-checkout`, `create-rental-courier-checkout`, `_shared/vat.ts`, `_shared/coupon.ts`.
- **Problem:** The same comments and logic recur: Stripe's shortest session lifetime with a longer gift-card or coupon hold (`create-checkout/index.ts:16`, `create-merch-checkout/index.ts:14`), customer reuse only when Stripe confirms the email (`create-penalty-checkout/index.ts:15`), VAT rate lookup. Only `vat.ts` and `coupon.ts` are shared. A change in hold or customer rules needs edits in several functions (see the 21% VAT commits touching merch and subscriptions separately).
- **Deletion test:** deleting `_shared/vat.ts` would copy its lookup into each checkout (earns its keep); the duplicated hold and customer code is where a shared module is missing.
- **Evidence:** commits `feat: add 21% inclusive VAT to merch checkout`, `fix: keep Stripe Checkout and customer invoice language Lithuanian`.
- **Strength:** Worth exploring

## 4. Paid state has one writer but the order and rental rules live in SQL triggers redefined across migrations
- **Files:** `supabase/migrations/20261115120000_paid_courier_rentals.sql` (`apply_member_rental_rules`, `guard_member_order_insert`, `record_paid_courier_rental`), `20261105*` migrations (`used_credits` redefined in four files).
- **Problem:** The live rule for "may this member rent" is the last definition of several functions plus triggers; to know it a reader must replay migrations. Live DB also changed outside the migration history (status.md: SQL-editor migrations not recorded in `schema_migrations`).
- **Deletion test:** the triggers concentrate rules that would otherwise be in every insert path (earn their keep); the redefinition history is the friction.
- **Evidence:** migration file names above; `obsidian/meta/status.md` ("applied by hand ... not recorded").
- **Strength:** Worth exploring

## 5. Admin app shares schema types by copy
- **Files:** `src/lib/database.types.ts`, `admin/src/lib/database.types.ts` (24 touches each in 90 days), `admin/` calls `cancel-subscription`, `delete-subscriber`, `admin-cancel-subscription`, `get-analytics`.
- **Problem:** Two copies of generated types must be regenerated together (rule in `CLAUDE.md`); functions serve two apps with different callers, and the admin cancel bug of 2026-11-18 came from the admin path updating a row without going through the same cancel rule as members.
- **Deletion test:** not applicable to the copy; the admin-only function `admin-cancel-subscription` concentrates the Stripe cancel rule, so it earns its keep.
- **Evidence:** commit `fix: cancel the Stripe subscription when an admin cancels a member`.
- **Strength:** Speculative

## 6. LP Express: one adapter behind a single action router
- **Files:** `supabase/functions/lpexpress/index.ts`, `_shared/lpexpress.ts`, `src/lib/lpexpress.ts`.
- **Problem:** Six actions behind one endpoint with `{ action, ...params }`; only one carrier, so the seam is hypothetical. Not a defect today; noted because merch and rentals both ship (see [[decisions-from-chat]] when chat is read).
- **Deletion test:** deleting `src/lib/lpexpress.ts` would move the `invoke` wiring into three components (earns its keep, thin).
- **Note (2026-11-20, `6fe244d`):** return-parcel sizing now depends on `products.shipping_size` set by hand in admin, with `S` as silent default for unset sets; the sizing rule lives only in this function.
- **Strength:** Speculative

## 7. Image optimiser copied into two apps; one call site bypasses the upload helper

- **Files:** `src/lib/optimise-image.ts`, `admin/src/lib/optimise-image.ts` (identical 75 lines), `admin/src/lib/upload-to-storage.ts`, `src/pages/Community.tsx` (`FeedPanel` inline upload at `:825`).
- **Problem:** the `optimiseImage` module is duplicated per app (admin shares no code with the storefront, see candidate 5), so a change to size or quality needs two edits. The storefront has no upload helper: only `Community.tsx` calls `optimiseImage`, then writes its own storage sequence.
- **Deletion test:** deleting the admin copy would move the logic back into callers' absence (a real duplicate, not concentration); deleting `upload-to-storage.ts` would spread bucket, cache and optimise rules over five admin call sites (earns its keep).
- **Evidence:** commits `7634f18`, `53383b4` (2026-11-19). Branches merged into HEAD `52c4de3` (PR #126, #124); the divergence noted earlier is resolved.
- **Strength:** Speculative

## Smaller items
- `trackEvent` (`src/lib/analytics.ts:104` at `e9881a6`) has no caller found by `rg`.
- Tracker ids have two sources (`e9881a6`): GA and Pixel ids come from `VITE_*` env vars, the GTM and Omnisend ids are constants in `analytics.ts`, so changing environments touches two places. Locality improved otherwise: all four loaders now sit behind one consent seam (`ConsentContext`).
- `.env.example` and code disagree (see [[environment-variables]]).

## Conflicts (code vs docs)
- `AGENTS.md` says `admin/` is a git submodule (`bricktime-admin`); `CLAUDE.md` says it is a plain tracked directory. Code: no `.gitmodules`, and `git ls-files admin` lists 130 files, so it is a plain directory. `AGENTS.md` is stale.

## 4. Two cart modules with parallel shape but separate rules
- **Files:** `src/contexts/MerchCartContext.tsx`, `src/contexts/RentalCartContext.tsx`, `src/components/cart/MerchCartSection.tsx`, `src/components/cart/RentalCartSection.tsx` (were `src/pages/MerchCart.tsx` and `RentalCart.tsx` before commit `101361f`, one cart page `src/pages/Cart.tsx`), `supabase/migrations/20261119150000_claim_rentals.sql`, `src/lib/rental.ts`.
- **Problem:** Both carts hold local state in the browser (localStorage per status note) with their own limits (6 lines/qty 10; 10 sets). The rental rules (tier, availability, budget, door delivery) are checked in `RentalCart.tsx` for display and again in SQL (`guard_member_order_insert`), so the interface a caller must know is spread across a page and a trigger. Since `5dbc994` the cart also has a paid-courier path (one €3 Stripe fee, then `stripe-webhook` calls `record_paid_courier_rentals`), so a cart rental reaches `orders` by three routes: `claim_rentals`, `record_paid_courier_rentals`, and the single-set `record_paid_courier_rental`. The ten-set limit is repeated in `RentalCartContext.tsx`, `create-rental-courier-checkout` and both SQL functions (comments say they mirror each other).
- **Deletion test:** deleting `claim_rentals` would move the all-or-nothing loop into the page (moves complexity, so it earns its keep); the client-side pre-checks in `RentalCart.tsx` duplicate the guard.
- **Evidence:** commit `36ec075`, `ba70986`; commits `5dbc994` (courier fee for carts), `a82d3e4`; migration `20261119180000_cart_review_fixes.sql` redefines both RPCs the day they were added (applied live per status, 2026-11-19, unverified). Both are very recent, so churn is not yet measured.
- **Strength:** Speculative

## 8. Admin alert kinds are declared in four places, and webhook branches carry two side effects each
- **Files:** `supabase/functions/_shared/admin-notifications.ts` (kind union + `formatAdminMessage`), `supabase/functions/stripe-webhook/index.ts` (`enqueueAdminNotification` calls at `:851`, `:1074`, `:1156`; 1196 lines), `supabase/migrations/20261122120000_admin_notifications.sql` (the `new_subscriber` producer is a trigger), `supabase/functions/send-admin-notifications/index.ts`.
- **Problem:** The outbox has one narrow interface for producers, but a new kind needs a union member, a `case` in the formatter and a producer in either the webhook or SQL; the drain treats an unknown kind as `skipped`, so a missing formatter case fails quietly. Two producer shapes (TS call, DB trigger) feed the same table. In the webhook, `invoice.payment_failed` now queues an alert, pauses the subscriber and pushes an Omnisend event in one branch, and the order matters (alert first, so an Omnisend failure that returns 500 and triggers a Stripe retry does not lose it). Phase 2 kinds (merch, mystery box, courier, penalty, gift card) will add more call sites to the same file.
- **Deletion test:** deleting `enqueueAdminNotification` would push the swallow-errors and `23505` handling into every webhook call site (moves complexity, so it earns its keep). `sendWhatsAppAlert` is one adapter at the provider seam, so that seam is hypothetical until a second provider exists.
- **Evidence:** commits `ede8729`, `8c79cf6`; status 2026-11-22 (Phase 2 pending); `admin-notifications_test.ts` covers the formatter only. Commits `ef70708`, `2ee7b47` (sanitising untrusted fields inside the formatter) exist only on branch `feat/whatsapp-admin-notifications`, not at `3f5a813`; where they land, input hygiene sits in the same module as message wording.
- **Strength:** Worth exploring
- **Update 2026-11-22 (HEAD `47444f1`):** the outbox now has 12 kinds. Six come from DB triggers in `20261122130000_admin_notification_events.sql`, three from the webhook, so one kind list is spread over the TS union, `formatAdminMessage`, SQL trigger functions, `DAILY_CAPS` in the drain, `WHATSAPP_ALERT_KINDS` in admin, and the partial index `admin_notifications_sent_kind_idx` (its migration says the kind list must match `DAILY_CAPS` by hand). The channel seam now has two adapters for real (`whatsapp.ts` with Meta and Twilio inside, and `telegram.ts`, joined in `alert-channels.ts`), so that seam is real. Evidence: commits `82710da`, `9da9768`, `9046a9b`. Strength raised to `Worth exploring`.
- **Update 2026-11-30 (HEAD `4ac4f30`, branch-only):** a third per-kind formatter, `formatAlertCard` (`admin-notifications.ts:321`), joins `formatAdminMessage` and `formatTelegramMessage`, so a new kind now needs one more `case`; a missing card case falls back to text without any warning. Card rendering adds a runtime dependency of the drain on the public storefront (fonts from `SITE_URL/fonts/`) and on cdn.jsdelivr.net (resvg wasm); a failure only drops the picture (`send-admin-notifications/index.ts`, `console.error`). Locality of the fallback chain is good: image → HTML → plain all sit in `sendTelegramAlert`.

## 9. Two migrations share timestamp `20261122130000`
- **Files:** `supabase/migrations/20261122130000_admin_notification_events.sql`, `supabase/migrations/20261122130000_subscriber_country.sql`.
- **Problem:** both files start with the same version; `CLAUDE.md` warns that a timestamp collision fails `db push` with a `schema_migrations` primary-key violation. Locality of schema ordering depends on a manual `ls` check by whoever names the file.
- **Deletion test:** not applicable (a naming collision, not a module).
- **Evidence:** both are at HEAD `47444f1` (`git ls-tree`); the two came from separate branches (`feat/telegram-admin-alerts`, `feat/address-autocomplete`). Whether either is applied live is unknown.
- **Strength:** Worth exploring

## 10. Admin-role check and CORS boilerplate repeated in every admin-only function
- **Files:** `supabase/functions/{admin-assistant-chat,admin-invite,omnisend-sync-catalog,admin-cancel-subscription,delete-subscriber,lpexpress,lpexpress-sync}/index.ts`.
- **Problem:** each function re-implements the same steps inline (read `Authorization`, `createClient` with the caller's header, `auth.getUser()`, compare `app_metadata.role` with `"admin"`, answer 401/403) and declares its own `corsHeaders` and `json` helper (`corsHeaders = ` appears in 22 function files). The interface a new admin function must follow is a convention, not a module, so one copy that forgets the role check is not caught by anything. Locality of the "who is an admin" rule is poor: the same claim is also checked in RLS policies (`auth.jwt() -> app_metadata ->> role`).
- **Deletion test:** there is no shared module to delete; introducing one would concentrate the check (complexity would move into one place), so the repetition is the shallow part, not an existing module.
- **Evidence:** `admin-assistant-chat/index.ts:31-40`, `admin-invite/index.ts:40-50`, `omnisend-sync-catalog/index.ts:163-173` (the first three added 2026-11-23 and after, commits since `872d51b`); `rg` list above.
- **Strength:** Worth exploring

## 11. Storefront paths are string literals across components
- **Files:** `src/App.tsx` (12 literals), `src/pages/Checkout.tsx` (11), `src/pages/Account.tsx` (7), `src/components/cart/RentalCartSection.tsx` (6), `src/components/Nav.tsx` (6), `src/components/LegacyRedirect.tsx`; `scripts/postbuild-seo.mjs`; `public/llms.txt`.
- **Problem:** commit `a4a3df8` renamed URLs to Lithuanian and `101361f` merged the carts; the route table, `navigate`/`Link` targets, the build-time sitemap and prerender script and `llms.txt` each hold their own copy of a path, with `LegacyRedirect` as the only compatibility seam. The only existing path constants are in `src/lib/mystery-box.ts` (`MYSTERY_ORDERS_PATH`). A rename touches many files, which is the cost of low locality.
- **Deletion test:** not applicable (no module exists to delete).
- **Evidence:** commits `a4a3df8`, `101361f`, `7d81ea2`, `3830b2f`; counts from `rg` on 2026-11-24 (literals starting with `/paskyra`, `/rinkiniai`, `/apmokejimas`, `/prenumerata`, `/krepselis`; may undercount template-string paths). Whether `scripts/postbuild-seo.mjs` reads the routes from `App.tsx` was not checked: TODO: unknown.
- **Strength:** Speculative

## 12. Delivery fees are declared once per runtime and kept equal by comment
- **Files:** `src/lib/courier.ts` (`COURIER_FEE = 10`, `MERCH_COURIER_FEE = 5`, `HOME_DELIVERY_MONTHLY_FEE = 10`), `supabase/functions/_shared/courier.ts` (`COURIER_FEE_CENTS`, `MERCH_COURIER_FEE_CENTS`, `HOME_DELIVERY_FEE_CENTS`); aliases `RENTAL_COURIER_FEE` (`src/lib/rental.ts:4`), `MERCH_COURIER_FEE` (`src/components/merch/MerchDelivery.tsx:7`) and `HOME_DELIVERY_FEE` (`src/pages/Subscribe.tsx:25`).
- **Problem:** `41dd4a0` and `a40a368` improved locality: the local `300`s in five edge functions and the `3`s in two pages now come from one module per runtime. The storefront and the edge functions still each keep their own copy of three fees. The browser shows its values and the server charges its own; only a "keep both equal" comment ties them, with no test or type. This drift already happened once: at `41dd4a0` the server charged €10 while `Checkout.tsx` still showed a local €3, until `a40a368` fixed it. Three aliases add names but no behaviour.
- **Deletion test:** deleting the aliases would only move callers to the `courier.ts` names, so they are pass-throughs. Deleting either `courier.ts` would scatter the numbers again, so each one earns its keep inside its own runtime.
- **Evidence:** commit `41dd4a0` (fee 3 to 10, edits in 7 files); commit `a40a368` (merch €5, monthly add-on €3 to €10, 11 files); `git diff 41dd4a0 a40a368 -- src/pages/Checkout.tsx`.
- **Strength:** Worth exploring

## 13. Release gating lives in five callers with two different rules
- **Files:** `src/lib/release.ts` (`isProductReleased`), `src/pages/Archive.tsx:71`, `src/components/FeaturedProducts.tsx:103`, `src/components/PlanFitConfigurator.tsx:57`, `src/pages/Drop.tsx:205`, `scripts/postbuild-seo.mjs:249`; reader `src/hooks/useSubscriberPlan.ts`.
- **Problem:** `c4569a8` fixed the leak (sets shown before their date) by adding the check to each list that leaked, so the rule has no single seam. Two lists use `isProductReleased` (early access by plan); two use a PostgREST `release_date` filter without early access, so an early-access member sees a set in the catalog but not in the plan picker or related sets; the build script has a third copy. The product page itself (`Drop.tsx:180`) has no gate, and no migration mentions `release_date`, so the database does not enforce it either. Any new product list must remember the check; the bug fixed today came from exactly that. `useSubscriberPlan` also reads `subscribers.plan` again although `AuthContext` already loads it into `profile.plan` (`AuthContext.tsx:46-58`).
- **Deletion test:** deleting `isProductReleased` would put its eight lines back into two callers (it earns a little, but is shallow: two callers, and the other three callers do not use it). Deleting `useSubscriberPlan` would move one query back into two components; it is a pass-through over a read `AuthContext` already does.
- **Evidence:** commit `c4569a8` (6 files); session-log 2026-11-30 (Koenigsegg 42232 leaked onto the featured grid); `git grep release_date HEAD -- supabase/migrations` finds nothing.
- **Update (2026-11-30, HEAD `6e3fecc`):** `c4569a8` is not in HEAD (branch `fix/release-timer-catalog` only). At HEAD only `Archive.tsx:80-97` gates, inline; `FeaturedProducts`, `PlanFitConfigurator` and the `Drop` related sets have no gate, so the friction above is larger on this line, not smaller.
- **Update (2026-11-30, HEAD `c1d774d`):** PR #203 is now in HEAD as `005c9bb`; the five callers and two rules above match HEAD (`Archive.tsx:71`, `FeaturedProducts.tsx:103`, `PlanFitConfigurator.tsx:57`, `Drop.tsx:205`, `postbuild-seo.mjs:249`). The product page by direct link (`Drop.tsx:180-184`) is still ungated.
- **Update (2026-11-30, HEAD `12cda3f`):** a sixth copy of the rule now lives in SQL: `apply_member_rental_rules` (`20261130142222_release_date_rental_guard.sql:61-69`, comment "Same rule as isProductReleased in src/lib/release.ts") refuses a member rental before release, with early access. The database now enforces the rental, which removes the "no migration mentions `release_date`" gap, but the rule is restated across two runtimes and kept equal by comment; the `Drop` page still opens and shows a scheduled set by direct link.
- **Update (2026-11-30, HEAD `e9881a6`):** PR #211 is in HEAD as `7ebd5bb` (migration identical to `12cda3f`), so the SQL copy of the rule is on the main line now; the product page by direct link is still ungated client-side, but a rental from it is refused by the trigger.
- **Strength:** Strong

## 14. Newsletter consent is a metadata key shared by two runtimes, sent once from the browser
- **Files:** `src/components/AuthForm.tsx:49-50,68-71`, `src/components/NewsletterOptIn.tsx`, `supabase/functions/omnisend-subscribe/index.ts:16,30`.
- **Problem:** the opt-in is a hidden interface: `AuthForm` writes `newsletter_opt_in` / `newsletter_opt_in_at` into auth user metadata and `omnisend-subscribe` reads `newsletter_opt_in` by the same string, with no shared type; the `registration` source and its tag are also strings on both sides. The subscribe call is made once by the browser right after `signUp`; if it fails the error only reaches `console.error`, so a member who ticked the box can be missing from Omnisend and nothing retries or records it. The consent then lives only in auth metadata, not in `subscribers`, which every other module reads.
- **Deletion test:** deleting `NewsletterOptIn` would move a 37-line checkbox back into `AuthForm` (shallow, one caller, kept for size). Deleting `hasRegistrationOptIn` would remove the only server check, so it earns its keep.
- **Evidence:** commits `0e3a761`, `6e3fecc` (2026-11-30); `git grep newsletter_opt_in HEAD` finds only these two files.
- **Update (2026-11-30, HEAD `e7bc43d`):** the call moved from `AuthForm` to an effect in `AuthContext.tsx:78-90`, the email now comes from the session, and success is recorded as `newsletter_synced_at` in auth metadata, so a failed call is retried on a later sign-in. The "nothing retries or records it" part above no longer holds. Still true: the consent is a set of metadata string keys (`newsletter_opt_in`, `newsletter_opt_in_at`, `newsletter_synced_at`) now read or written in three files across two runtimes (`AuthForm.tsx`, `AuthContext.tsx`, `omnisend-subscribe/index.ts`) with no shared type, and it stays outside `subscribers`. `AuthProvider` gained a marketing side effect, so the auth module's locality drops. The server check is now `checkRegistrationOptIn` (`omnisend-subscribe/index.ts:40`).
- **Strength:** Worth exploring

## 15. Discount code checks are repeated in six callers and two runtimes
- **Files:** `src/lib/coupon-scope.ts`, `supabase/functions/_shared/coupon.ts:56-78`; storefront callers `src/pages/Checkout.tsx:475-510`, `src/pages/Subscribe.tsx:131-139,215-259`, `src/components/merch/MerchDiscountCode.tsx:118-133`; server callers `create-checkout/index.ts:231-245`, `change-subscription/index.ts:52-74`, `create-merch-checkout/index.ts:357-375`.
- **Problem:** `fd6f495` added the scope rule (merch, monthly, annual) by copying `couponAppliesTo`, `COUPON_SCOPE_COLUMNS` and the Lithuanian `COUPON_NOT_APPLICABLE` text into both runtimes, tied by a "Mirrors" comment only (same pattern as #12). The other code checks (active, expiry, `max_uses`) were already written inline in each of the six callers, each with its own select string, so one rule change touched nine files. Error copy is mixed: `Subscribe.tsx` returns English ("This code has reached its usage limit") next to the new Lithuanian scope message. Locality is low: there is no single module a caller asks "is this code valid for this purchase".
- **Deletion test:** deleting `couponAppliesTo` would put a three-line branch back into six callers; it is shallow but concentrates the one new rule, so it earns a little. Deleting the browser copy would only move the preview check out, since the server enforces it.
- **Evidence:** commit `fd6f495` (14 files, 2026-11-30); test `supabase/functions/_shared/coupon_test.ts` covers the server copy only.
- **Strength:** Worth exploring

## 16. Penalty state has two stores and a second writer in the admin browser
- **Files:** `admin/src/components/MissingPartsCharge.tsx` (new in `ac8b9e5`; in HEAD since `66efc54`, PR #208), `admin/src/components/OrderDetailSheet.tsx`, `supabase/functions/create-penalty-checkout/index.ts:97-110`, `supabase/functions/stripe-webhook/index.ts` (penalty clearing near line 470), `src/pages/Account.tsx:360-399,496`, tables `subscribers.penalty_amount`/`penalty_reason` and `subscriber_penalties`.
- **Problem:** A penalty is one amount on the subscriber row plus a history row in `subscriber_penalties`, and nothing keeps the two in step except caller order. The new admin step writes both as two separate requests from the browser (insert, then update, then the return status change), so a failure between them leaves a `pending` record with no amount owed, or a charge with the return still open. Callers must know the invariant "one outstanding penalty per member", because checkout settles only the newest `pending` record; the admin step enforces it with its own read, and the comment in the file says why. The interface of "charge a member" is the table shape itself; locality is low (admin component, two edge functions, Account page).
- **Deletion test:** deleting `MissingPartsCharge` would move its rules (one outstanding penalty, rounding, the Lithuanian reason and customer note) into `OrderDetailSheet`; it earns its keep as a UI module, but the penalty rules inside it are not shared with any other writer.
- **Evidence:** commit `ac8b9e5` (2026-11-30); code comments at `MissingPartsCharge.tsx` lines 47-48 and 65-66; status note: "no email yet".
- **Strength:** Worth exploring

## 17. Gift card eligibility is restated in five callers and the SQL spend
- **Files:** `supabase/functions/create-checkout/index.ts:415` (`holdGiftCard`), `create-merch-checkout/index.ts:359` (`resolveDiscount`), `change-subscription/index.ts:52` (`resolveDiscountCode`), `verify-gift-card/index.ts:21-62`, `stripe-webhook/index.ts:761` (`listSpendableGiftCards`), `supabase/migrations/20261130150000_gift_card_balance.sql:100` (`spend_gift_card`).
- **Problem:** `spend_gift_card` is a deep module: one call with row lock, idempotent `ref`, ownership binding and hold rules. But the question "can this member use this card now" (active, not expired, `balance_cents > 0`, unowned or owned by the caller, not held by another open checkout) is also written as its own query in each of the five edge-function callers, each with its own select string; `9956244` touched all five to swap `amount_cents` for `balance_cents` and add the owner filter, and `2e511ee` changed the hold rule again in SQL only. The amount a checkout discounted crosses from the checkout functions to the webhook as session metadata `giftCardCents`, a string contract with a fallback (`total_details.amount_discount`) for older sessions; nothing but comments ties writer and reader. Generated types at HEAD lack `balance_cents`, the ledger table and the RPCs, so callers cast (`Account.tsx` uses `typeof giftCards`).
- **Deletion test:** deleting `spend_gift_card` would spread locking and idempotency across four writers (it earns its keep). Deleting any one caller's eligibility query would only move it, since the RPC already refuses an ineligible card; the queries exist to give an early, specific error before Stripe is called.
- **Evidence:** commits `9956244`, `2e511ee`, `793ff1f` (2026-11-30), merged as `ca6b5d8` (PR #210, in HEAD `e9881a6`); same shape as #15 for coupons. Since `ca6b5d8` the storefront `Account` also reads cards two ways (email match on `gift_cards` plus RPC `get_my_gift_cards`, `src/pages/Account.tsx:576`) and merges them by id.
- **Strength:** Worth exploring

## 18. The article slug rule lives in three places, and the body has two renderers
- **Files:** `supabase/migrations/20261201120000_articles_slug_format.sql` (check `articles_slug_format`), `supabase/migrations/20261201002121_articles.sql` (`set_article_slug` trigger via `public.slugify`), `admin/src/lib/articles.ts:18` (`SLUG_PATTERN`), `admin/src/components/articles/ArticleEditSheet.tsx:95-101`, `scripts/postbuild-seo.mjs:346-351` (inline regex), `admin/src/components/articles/ArticleBodyPreview.tsx:11`, `src/pages/Article.tsx` (DOMPurify render).
- **Problem:** `bc6d7b6` states the slug shape three times in three runtimes (SQL check, admin TS regex, build-script regex), tied by "same shape" / "mirrors" comments only (same pattern as #12 and #15). The admin interface also carries `getArticleUrl` with a hardcoded `https://www.bricktime.lt` beside the storefront's own `ARTICLES_PATH`, so the `/straipsniai` path is known in two apps. The article body is raw HTML: the storefront sanitises it with DOMPurify and its own styles, the admin preview shows it in a sandboxed iframe with separate inline styles, so what the editor previews is not the module that renders it live.
- **Deletion test:** deleting `SLUG_PATTERN` would only move the check to the database error (the check constraint already refuses the row), so it is a pass-through that buys an early message. Deleting the postbuild filter would leave the `writePage` `dist/` guard as the only defence, which fails the whole build instead of skipping one row, so the filter earns its keep for locality of failure.
- **Evidence:** commits `bbed73b`, `bc6d7b6` (2026-12-01); code comments "Same shape the database enforces" (`admin/src/lib/articles.ts:16`) and "Mirrors the articles_slug_format constraint" (`postbuild-seo.mjs:344`).
- **Strength:** Speculative

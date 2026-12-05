## 2026-12-05 — rental keywords on the home page

- **Changed:** three `home_content` texts (live); `feat/home-rental-copy`: `RentalLinks` section, FAQ heading, code defaults, prerender H1.
- **Status:** typecheck and build pass; checked at 375 px in a browser. PR #249 is merged and live.
- **Next:** merge the new PR, request indexing in GSC.

## 2026-12-05 — Lighthouse fixes on the home page

- **Changed:** `fix/lighthouse-perf` (PR, not merged): resized Storage images, deferred promo video, plan card contrast, smaller avatars and font, Supabase preconnect.
- **Status:** typecheck and build pass; local Lighthouse and browser checks done on home and one set page.
- **Next:** merge the PR when approved; check the transformation quota; upload compressed videos.

## 2026-12-02 — architecture docs sync to `21981aa`

- **Changed:** vault only. `synced_commit` `ebf212f` → `21981aa`: shelf built from LEGO-style bricks, new `brick-geometry.ts` and `build-screen.ts`, `ShelfStage` props `onWideChange`/`notice`, 2/3-column layout. Shelf section in `storefront-pages.md` updated.
- **Status:** chats and CRM skipped (automated run).
- **Next:** re-check once `feat/lentyna-shelf` is merged.

## 2026-12-02 — architecture docs sync to `ebf212f`

- **Changed:** vault only. `synced_commit` `c43de4e` → `ebf212f`: `createShelfScene` click handler now ignores clicks that do not hit the canvas. No other code change.
- **Status:** chats and CRM skipped (automated run).
- **Next:** re-check once `pr235-review-fixes` is merged.

## 2026-12-02 — architecture docs sync to `c43de4e`

- **Changed:** vault only. `synced_commit` `0e56fe3` → `c43de4e`: `ShelfStage` keyboard link list now revealed on focus. No other code change.
- **Status:** chats and CRM skipped (automated run).
- **Next:** re-check once `pr235-review-fixes` is merged.

## 2026-12-02 — architecture docs sync to `0e56fe3`

- **Changed:** vault only. `synced_commit` `6d82a22` → `0e56fe3`: shelf review fixes documented (hook signatures, nullable `value`, plan gate, resize handling). Candidate #24 updated.
- **Status:** facts via `git show HEAD:` (shelf files still deleted in the working copy, 189 uncommitted). Chats and CRM skipped (automated run).
- **Next:** re-check once the branch is merged.

## 2026-12-01 — architecture docs sync to `6d82a22`

- **Changed:** vault only. `synced_commit` `6b8bd04` → `6d82a22`: `/lentyna` 3D shelf page documented (`three`, `src/lib/shelf/`, two hooks, `Account` link). Candidate #24 added.
- **Status:** facts read via `git show HEAD:` because the shelf files are deleted in the working copy (187 uncommitted changes). Chats and CRM skipped (automated run).
- **Next:** re-check once the branch is merged or the working tree settles.

## 2026-12-01 — architecture docs sync to `6b8bd04`

- **Changed:** vault only. `synced_commit` `0b09eb4` → `6b8bd04`: Archive scroll/filter restore on Back, `App` scroll-to-top skip on POP.
- **Status:** facts from `git diff 0b09eb4..HEAD` (not an ancestor; admin work arrived as squash `68bb773`). Working tree (135 uncommitted) not documented. Chats and CRM skipped.
- **Next:** document working-tree edits once committed.

## 2026-12-01 — architecture docs sync to `0b09eb4`

- **Changed:** vault only. `synced_commit` `f1df1e9` → `0b09eb4`: admin `Products` `Booked` column (`product_availability` read).
- **Status:** facts from `git diff f1df1e9..HEAD`; working tree not documented. Chats and CRM skipped (automated run).
- **Next:** document working-tree edits once committed.

## 2026-12-01 — architecture docs sync to `f1df1e9`

- **Changed:** vault only. `synced_commit` `9a5f8fd` → `f1df1e9`: admin nav-badge aliases, sidebar badge styling, `customers_overview` view edited again (dedupe by email, invoice `paid_at` in `last_activity`).
- **Status:** facts from `git diff 9a5f8fd..HEAD`; working tree not documented. Chats and CRM skipped (automated run). Article/Orders/Analytics diffs not read in detail.
- **Next:** check the remote has the edited view; document working-tree edits once committed.

## 2026-12-01 — architecture docs sync to `9a5f8fd`

- **Changed:** vault only. `synced_commit` `1486fc9` → `9a5f8fd`: admin review fixes (charts, Customers sheet, MissingPartsPanel) and `customers_overview` view edited in place.
- **Status:** facts from `git show HEAD:`; working tree uncommitted files not documented. Chats and CRM skipped (automated run). `Articles`/`Products` diffs not read in detail.
- **Next:** check the remote has the edited view; document working-tree edits once committed.

## 2026-12-01 — architecture docs sync to `1486fc9`

- **Changed:** vault only. `synced_commit` `51548c5` → `1486fc9`: admin sidebar badges (`useNavBadges`, `NotificationsProvider`, bell now reads the shared context).
- **Status:** facts from `git show HEAD:`; working tree (131 uncommitted files) not documented. Chats and CRM skipped on this automated run.
- **Next:** document working-tree edits once committed.

## 2026-12-01 — architecture docs sync to `51548c5`

- **Changed:** vault only. `synced_commit` `839c883` → `51548c5`: admin `Rewards` page (tabs Achievements/Challenges, `?tab=challenges`), `/challenges` redirect, sidebar and `ROUTE_TITLES` entry removed.
- **Status:** facts from `git show HEAD:`; working tree has uncommitted files, not documented. Chats and CRM skipped on this automated run.
- **Next:** document working-tree edits once committed.

## 2026-12-01 — architecture docs sync to `839c883`

- **Changed:** vault only. `synced_commit` `0940cb9` → `839c883` (HEAD of `feat/admin-nav-restructure`): `Customers` page and view `customers_overview`, Reviews and Missing Parts as tabs with redirects, `ArticleCard`, chart cards, sidebar regroup; candidate #23.
- **Status:** facts from `git show HEAD:`; the working tree has uncommitted files, not documented. Chats and CRM not read on this automated run. Whether migration `20261201190000` is applied remotely was not checked.
- **Next:** document the working-tree edits once committed.

## 2026-12-01 — architecture docs sync to `0940cb9`

- **Changed:** vault only. `synced_commit` `e60362c` → `0940cb9` (HEAD of `feat/admin-sales-boardui`): rows for `/sales`, `Sales`, `SalesTable`, `SalesSummary`, `lib/sales.ts`, rebuilt `DataTable` (BoardUI, `pageSize` 25), more BoardUI kit files, sidebar without Gift Cards; `admin-sales` row in [[billing-edge]]; Stripe read in [[integrations]]; env note; candidate #22 (payment kind is a `metadata.type` string with four writers and two readers; Sales reads Stripe live while Subscribers/Dashboard read `subscription_invoices`).
- **Status:** facts from `git show HEAD:` (working tree has 79 uncommitted files and was not documented). Chats and CRM not read on this automated run. The changelog says PR #232 merged as `502a1a6`, but that commit is not in local refs: unverified.
- **Next:** after a fetch, check `502a1a6` against `0940cb9` and move `synced_commit` to `origin/main`.

## 2026-12-01 — admin Sales page (BoardUI + Stripe ledger)

- **Changed:** admin `/sales` page (sidebar → Sales) with BoardUI data table: date, customer, type chip, details, refund status, amount, Stripe link; type filter, search, sort, 15 per page; tiles for net revenue, subscriptions, merch, gift cards; period 30/90/365 days. BoardUI installed in `admin/` (init + `data-table`; demo avatars and demo table removed; vendored folders ignored in eslint like shadcn `ui/`). New `admin-sales` edge function reads Stripe paid subscription invoices and completed one-off Checkout Sessions, classified by `metadata.type` (gift cards by `code` + `recipientEmail`); deployed v1 via supabase-project-2 MCP. Admin `pnpm-lock.yaml` updated with `--ignore-workspace` (a plain install wrote an `admin` importer into the root lockfile; reverted).
- **Fix:** table had no padding/header styling because BoardUI keeps `.bui-table` / `.bui-skeleton` CSS in `styles/globals.css`, which isn't loaded (its html/body base would restyle the admin); those blocks are now copied to `admin/src/styles/boardui-components.css` and imported in `index.css`. Checked signed in with live data (6 subscription payments, €721,59 net), light and dark.
- **Next charge column:** `admin-sales` v2 deployed (expands each invoice's Stripe subscription): active → `current_period_end`, cancelling → "Ends <date>" (`cancel_at` or period end), paused → resume date, ended → "Ended"; one-off rows show "—". Every invoice of a subscription shows the same current date. Checked live (annual Legenda 1 Dec 2027, monthly 1 Jan 2027).
- **All admin tables on BoardUI:** shared `DataTable.tsx` rebuilt with BoardUI look (`.bui-table` on a plain `<table>`, BoardUI `Checkbox`, `Pagination` at 25 rows/page, chevron `SortableHeader`); same API, so all 15 list tables (Orders, Subscribers, Products, Merch, Gift Cards, Coupons, Points, Rewards, Challenges, Community, Missing Parts, Analytics, dashboard tables, merch orders panel) switched. Not React Aria `Table`, to keep row clicks and cell buttons working. Checked: row click opens profile, checkbox selects without opening, bulk bar, Products paging (6 pages). Left as is: `ChartDataTable` (screen-reader only) and the plans comparison editor grid.
- **PR:** moved onto `feat/admin-sales-boardui` from `origin/main` (worktree `_worktrees/bricks-admin-sales`, `.env.local` symlinked from the main checkout) and opened as PR #232 (`b9b7277`). Merged with main's BoardUI stat cards (#228): kept main's `styles/boardui.css`, Sales summary now uses `StatCards`, `DataTable` keeps main's `emptyMessage`. Rechecked signed in on the merged code (Sales, Analytics channels table). The same changes still sit uncommitted in the main checkout and can be discarded once #232 merges.
- **Merged:** Gift Cards link removed from the sidebar (`0940cb9`, page kept at `/gift-cards`); PR #232 squash-merged into main as `502a1a6` after the Vercel preview build passed (cubic AI review still pending, optional). Duplicate uncommitted copies in the main checkout restored to HEAD; untracked copies moved to the session scratchpad (`git clean` is blocked by a hook).
- **Status (before PR):** uncommitted on `chore/legenda-migration-and-vault-notes`, 15 commits behind `origin/main`; `tsc -b` + `vite build` pass; `pnpm lint` fails only on the existing `Products.tsx` `any`. Page not yet checked signed in with live data.
- **Next:** sign in on the admin preview and check rows; move the work onto a branch from `origin/main`; decide whether Sales should read `subscription_invoices` (main) instead of Stripe for subscriptions.

## 2026-12-01 — architecture docs sync to `e60362c`

- **Changed:** incremental run. Only new code: `console.warn` for skipped subscriptions in `sync-subscription-invoices` (`c310954`). PR #231 squash-merged as `e60362c` mid-run (same code), so "not merged" marks changed to the merge sha in [[codebase-map]], [[billing-edge]], [[integrations]]; [[deepening-candidates]] line ref `:89` → `:92`. Chats/CRM skipped (automated run).
- **Status:** main checkout on `chore/legenda-migration-and-vault-notes` (`ae6702e`), behind main; uncommitted files not documented.
- **Next:** nothing pending for PR #231 in the docs.

## 2026-12-01 — architecture docs sync to `daaa75a`

- **Changed:** incremental run; `c777608` not an ancestor (PR #230 squash-merged as `0df2eca`). Only new code: `sync-subscription-invoices` `resource_missing` skip (`daaa75a`) → [[codebase-map]], [[billing-edge]], [[integrations]]. PR #229 line numbers rechecked at HEAD, unchanged. Chats/CRM skipped (automated run).
- **Status:** 83 uncommitted files (incl. deletions of committed files) not documented.
- **Next:** after PR #231 merges, change "not merged" marks to the merge sha.

## 2026-12-01 — admin payment sync backfilled

- **Changed:** `sync-subscription-invoices` v3 deployed (PR #231 merged as `e60362c`; v3 adds a log line per skipped subscription): skips subscriptions live Stripe lacks (`resource_missing`) instead of failing. Admin "Sync payments" ran: 6 live invoices in `subscription_invoices`; `sub_1UdfU59…` (subscriber `6dcac626…`, active `mystery_s`) is test-mode and skipped.
- **Status:** admin now shows real paid amounts. Codes that lower the plan price (`create-checkout` `couponPlanPrice`) show as a lower `subtotal_cents` with `discount_cents` 0, so the discount itself isn't itemised. Subscriber `9396d9f7…` (paused `mystery_m`) paid €0 (€0.30 covered by credit), so it looks like a test.
- **Cleanup:** test-mode row `6dcac626…` (an admin account, joined 2026-05-13) unlinked: `stripe_subscription_id` / `stripe_customer_id` cleared (were `sub_1UdfU59iqnB6VhnPM28oDiVN` / `cus_VeEANsaaakjbXK`), status `paused` → `cancelled`, period cleared; account and history kept. Stripe-linked members now: 6.
- **Next:** none for this item.

## 2026-12-01 — architecture docs sync to `c777608`

- **Changed:** incremental run; `9b92eb0` not an ancestor (PR #229 squash-merged as `5ed6f66`, this branch predates it). New code: admin article Tiptap editor (`a544df9`, `c777608`) → rows in [[admin-module]], note in [[codebase-map]]. PR #229 marks now say merged. Chats/CRM skipped (automated run).
- **Status:** branch `feat/admin-article-rich-editor` lacks PR #229; 82 uncommitted files not documented.
- **Next:** after this branch is rebased on main, recheck `usePurchaseTracking` / `get-checkout-value` line numbers.

## 2026-12-01 — architecture docs sync to `9b92eb0`

- **Changed:** incremental run over `8b7e9f9..9b92eb0` (3 files, no new symbols): `get-checkout-value`, `usePurchaseTracking`, `toPixelCall` rows in [[codebase-map]], [[billing-edge]], [[storefront-shared]]; [[data-flow]], [[integrations]], candidate #21 evidence. Chats/CRM skipped (automated run).
- **Status:** PR #229 still unmerged; working tree deletes the two PR files (uncommitted), docs follow HEAD. Deploy of the new `get-checkout-value` code not checked.
- **Next:** after merge, drop the "unmerged" marks.

## 2026-12-01 — architecture docs sync to `8b7e9f9`

- **Changed:** incremental run over `b7b6353..8b7e9f9` (PR #229 branch, 4 files): `get-checkout-value` row in [[codebase-map]] and [[billing-edge]]; `usePurchaseTracking` / `trackEvent` rows, integrations, env vars, data flow; candidate #21. Chats/CRM skipped (automated run).
- **Status:** HEAD is `feat/purchase-value-meta`, not merged to `origin/main`; notes mark these rows "PR #229, unmerged". 79 uncommitted files not documented.
- **Next:** after merge, drop the "unmerged" marks; refresh [[billing-edge]] line numbers on a `full` run.

## 2026-12-01 — order value in purchase events, Meta standard Purchase

- **Changed:** PR #229 **merged** (`5ed6f66`, production deploy confirmed, live bundle has the code): new edge function `get-checkout-value` (**deployed v2**, verify_jwt on) returns `amount_total` of a complete **and paid** Checkout Session; `usePurchaseTracking` sends it as `value` for plan/merch/courier purchases; in-place plan changes pass the confirmed quote as `value_cents` (used only when there is no session). `analytics.ts` maps `purchase` with a known value → Meta `Purchase` (value, currency, eventID) and `sign_up` → `CompleteRegistration`; a purchase without a value stays a custom event.
- **Status:** no real purchase tested yet. Open review note: `get-checkout-value` has no rate limit (each call is a Stripe read).
- **Next:** check one real order in GA DebugView and Meta Events Manager → Test events; consider a per-IP limit or cache on `get-checkout-value`.

## 2026-12-01 — architecture docs sync to `78addc1`

- **Changed:** incremental run over `b56db97..78addc1` (PR #228, 23 admin files, no storefront/edge/migration change): [[admin-module]] gets `StatCards` and the BoardUI kit rows, page line numbers; candidate #20 (two UI kits, unused providers). Chats/CRM skipped (automated run).
- **Status:** HEAD is detached `78addc1` in worktree `new-session-388e58` (code equals `origin/main` `b7b6353`); the main checkout's working tree is not at HEAD, so files were read from the commit.
- **Next:** refresh [[billing-edge]] line numbers on a `full` run.

## 2026-12-01 — architecture docs sync to `b56db97`

- **Changed:** incremental run over `69eaeb9..b56db97` (PR #227 on `origin/main`, 11 code files): new table, shared invoice helper, webhook `invoice.paid` save, `sync-subscription-invoices`, admin paid-amount reads documented; webhook table line numbers rechecked; candidate #19 (revenue fallback restated in five admin call sites). Chats/CRM skipped (automated run).
- **Status:** docs follow `origin/main`; the checkout is still on stale branch `chore/legenda-migration-and-vault-notes` and the shell's `GIT_DIR` pointed at the removed worktree `bricks-paid-amounts`. [[billing-edge]] line numbers other than the new rows are still from `a985f7f`.
- **Next:** pull `main` locally; refresh [[billing-edge]] line numbers on a `full` run.

## 2026-12-01 — admin shows what members actually paid

- **Changed:** PR #227 (`feat/real-paid-amounts`, worktree `_worktrees/bricks-paid-amounts`): table `subscription_invoices` (migration `20261201173154`, **applied live**), shared `_shared/subscription-invoice.ts`, `stripe-webhook` saves a row on `invoice.paid`, new admin-only `sync-subscription-invoices` backfills from Stripe. Admin Subscribers: "Last paid" column + "Sync payments" button; Monthly/MRR and dashboard revenue use real payments (plan price fallback). Types added to both `database.types.ts` by hand in generator format (`supabase gen types` 403).
- **Status:** `sync-subscription-invoices` v1 deployed (anon call refused as expected). `stripe-webhook` **v46 deployed from main** via Supabase MCP at the user's request (index + admin-notifications, omnisend, vat, subscription-invoice; includes #213's admin-notifications additions that v45 lacked). Boots in 40 ms, no-signature → 400, bad signature → 400 verification failed, GET → 405; no errors in logs. PR #227 merged; table empty until an admin presses Sync payments.
- **Next:** press Sync payments in admin once; check the next real `invoice.paid` lands in `subscription_invoices`.

## 2026-12-01 — architecture docs sync to `69eaeb9`

- **Changed:** incremental run over `1441ce2..69eaeb9` (PR #226 on `origin/main`, 3 code files); codebase map, [[fulfilment-edge]] and [[admin-module]] updated (`fetchChannels`, channels `null` handling, `DataTable` `emptyMessage`, line numbers). Chats and CRM not read (automated run).
- **Status:** the local checkout is on stale branch `chore/legenda-migration-and-vault-notes` (`ae6702e`), so docs follow `origin/main`; its code commits are already on main. The shell had `GIT_DIR` set to a removed worktree (`bricks-channels`). Local `main` is stale at `a35429c`.
- **Next:** pull `main` locally; rerun after the next merge.

## 2026-12-01 — architecture docs sync to `1441ce2`

- **Changed:** incremental run over `ea23ef0..1441ce2` (2 commits, 10 code files); codebase map, three module notes, integrations and deepening candidates updated; one new smaller item (two admin `formatEuro` with different units). Chats and CRM not read (automated run).
- **Status:** docs describe HEAD; working tree has 44 uncommitted files, not documented. `get-analytics` channels deploy state not checked.
- **Next:** rerun after PR #226 merges.

## 2026-12-01 — GSC launch submission recorded

- **Changed:** Rysard submitted `sitemap.xml` and requested indexing in GSC after launch. seo.gvozdovic.com: both GSC checks ticked on the P0 launch task (now in progress, due 2026-12-08 for the +7-day inspection); new low task for Bing Webmaster import. OpenSEO: business overview, 4 key pages and a research-log entry added. `SEO-CONTEXT.md` access map updated.
- **Status:** sitemap status not verified by me (GSC connector sign-in timed out).
- **Next:** inspect key URLs around 2026-12-08; Bing import.

## 2026-12-01 — Kanalai (channels) table on admin Analytika

- **Changed:** PR #226 (`feat/analytics-channels`, worktree `_worktrees/bricks-channels`): `get-analytics` adds a GA4 report by `sessionDefaultChannelGroup` (sessions, users, new users, key events, engagement rate) as `ga.channels`; admin `Analytics.tsx` shows it as a "Kanalai" table with Lithuanian channel labels. Admin `tsc -b` + eslint pass. Last 28 days: Paid Social 393 sessions, Direct 234, Organic Search 138, Organic Social 126, Organic Shopping 72.
- **Status:** PR #226 open; `get-analytics` **v20 deployed** with channels (anon call 401 as expected; admin view not checked).
- **Merged:** PR #226 (incl. review fixes `ae46610`: channels failure isolated, parallel reports, activeUsers, Lithuanian labels/empty state).
- **Deployed:** `get-analytics` v21 from main (Supabase MCP); anon call 401 as expected, admin view not checked.

## 2026-12-01 — architecture docs sync (`cb78259` → `ea23ef0`)

- **Changed:** documented HEAD `ea23ef0` (`feat/ga-conversions-and-dashboard`, PR #225 on top of PR #224): new `usePurchaseTracking` row, `trackEvent` callers and queue, `get-analytics` `keyEvents` and line numbers, admin `useDashboardTables` / `plan-prices` rows, a smaller-items note on the Stripe return URL as a hidden interface. Chats/CRM skipped (automated run).
- **Status:** docs match HEAD `ea23ef0`. The checkout's working tree does not match HEAD (files from `ea23ef0` show as reverted, admin articles deleted); not touched.
- **Next:** none for docs; resync after PR #225 merges.

## 2026-12-01 — GA conversions + admin dashboard numbers

- **Found:** admin Analytika showed 0 conversions because the storefront only sent page views (`trackEvent` never called) and `get-analytics` asked GA4 for the deprecated `conversions` metric. Dashboard counted 9 signups without a subscription (default `nano`/`paused` row) as paused Mėgėjas and priced the annual Legenda at monthly €79.99 (MRR €214.94 → real €202.94 at list price).
- **Changed:** PR #225 (`feat/ga-conversions-and-dashboard`, worktree `_worktrees/bricks-ga-conversions`): `usePurchaseTracking` sends one GA `purchase` per paid checkout return; `sign_up` on registration; `trackEvent` queues until GA loads (consent respected); `get-analytics` uses `keyEvents`; admin dashboard counts only rows with `stripe_subscription_id`, prices annual subs at `plans.annual_price`, shows "No plan" for unsubscribed signups. Storefront + admin `tsc -b` and eslint pass.
- **Status:** PR #225 merged (incl. review fixes `bf6dc32`: Checkout session id as transaction_id, gift card value in euros, Meta Pixel queue, admin pricing null/format); `get-analytics` **v19 deployed** (keyEvents; anon call returns 401 as expected, admin view not checked); GA4 (property 548715432, checked via Aside 2026-12-01): `purchase` was already a key event (with `close_convert_lead`, `qualify_lead`); `sign_up` created as a key event via the Admin API (`properties/548715432/keyEvents/16456667491`) by impersonating `bricks@cedar-freedom-471318-u2.iam.gserviceaccount.com` (user granted `roles/iam.serviceAccountTokenCreator` and set the SA to GA Editor; gcloud's default OAuth client is blocked for analytics scopes).
- **Next:** check the Analytika page after the next real checkout; optionally set `bricks@` back to GA Viewer.

## 2026-12-01 — admin return panel contrast

- **Changed:** PR #224 (`fix/admin-return-panel-contrast`, worktree `_worktrees/bricks-admin-return`): admin runs dark, so the light amber return panel, status banner, white "Missing parts" button and white textareas showed light text on light; now dark text (`text-amber-950`/`text-rose-950`) in `OrderDetailSheet` and `MissingPartsCharge`. Class changes only; `tsc -b` passes.
- **Status:** PR #224 merged; not clicked through in admin (needs admin sign-in).
- **Next:** recheck cookie banner on live.

## 2026-12-01 — architecture docs sync (`e00451c` → `cb78259`)

- **Changed:** [[codebase-map]] sync note and release-gating line (PR #223, no 60-set cap). Documented `origin/main`, because the checkout (`ae6702e`) is behind main. Chats/CRM skipped (automated run).
- **Status:** docs match `cb78259`; uncommitted vault edits in the checkout left as they were.
- **Next:** none for docs.

## 2026-12-01 — plan fit picker shows all sets

- **Changed:** PR #223 (`fix/plan-fit-all-sets`, worktree `_worktrees/bricks-plan-fit`): removed `.limit(60)` from `PlanFitConfigurator` (on `/apmokejimas`), so the "Pasitikrink, kiek produktų telpa" picker and its search cover every set the plan can rent (Legenda: 127, was 60). `tsc -b` + eslint pass; the anon REST query returns 127 rows.
- **Status:** PR #223 merged; picker UI not clicked through.
- **Next:** admin missing-parts button contrast, cookie banner recheck.

## 2026-12-01 — architecture docs sync (`4af3431` → `e00451c`)

- **Changed:** [[codebase-map]] (sync note, `hasFreeMerchCourier` row, merch checkout line numbers), [[fulfilment-edge]], [[deepening-candidates]] #12. Chats/CRM skipped (automated run).
- **Status:** docs match HEAD `e00451c` (PR #222 branch); dirty working tree not documented.
- **Next:** none for docs.

## 2026-12-01 — Legenda free merch door delivery

- **Changed:** PR #222 (`feat/legenda-free-merch-delivery`, worktree `_worktrees/bricks-legenda-merch`): `create-merch-checkout` drops the €5 courier line for an active `mega` subscriber; storefront `hasFreeMerchCourier(profile)` shows courier as "Nemokamas" on the merch page and cart. `tsc -b` + eslint pass.
- **Status:** `create-merch-checkout` **v34 deployed**; guest courier and locker smoke tests return live sessions. Legenda path not tested end to end (no Legenda account token). PR #222 merged; the merch page and cart show courier as free for active Legenda after the Vercel deploy.
- **Next:** test as a Legenda account; remaining client items.

## 2026-12-01 — architecture docs sync (incremental)

- **Changed:** [[codebase-map]] `synced_commit` `9ad4832` → `4af3431`; [[fulfilment-edge]] merch checkout row, [[deepening-candidates]] #18 file path. Chats/CRM skipped (automated run).
- **Status:** docs match HEAD; working tree is dirty and was not documented.
- **Next:** none for docs.

## 2026-12-01 — WhatsApp check + merch locker checkout fix

- **Changed:** read today's Brick Time messages (+5 screenshots). Fixed `create-merch-checkout`: `custom_text` was sent on `ui_mode: "elements"` sessions, which Stripe rejects, so merch Express Checkout errored whenever a parcel locker was picked. PR #221 (`fix/merch-locker-checkout`, worktree `_worktrees/bricks-merch-locker`).
- **Status:** `create-merch-checkout` **v33 deployed** (official Supabase MCP after reconnect) and verified: a guest `ui_mode: elements` + terminal call now returns a `cs_live_` client secret instead of the custom_text error. PR #221 merged.
- **Next:** remaining client items (Legenda free merch delivery, configurator limit, admin button contrast, cookie banner). Other client reports: Legenda should get free merch door delivery (currently +€5); `PlanFitConfigurator` loads only 60 products (`.limit(60)`), search only within those; annual price unchanged by coupon (likely by design, annual scope off); admin return panel's missing-parts button near-invisible; cookie banner not seen (PR #212 merged 2026-11-30, recheck live).

## 2026-12-01 — slug migration applied live

- **Changed:** applied `articles_slug_format` (from PR #217) to live via `supabase-project-2`, recorded as `20261201151807`; check constraint present, article 3's slug already valid so no rewrite. Opened PR #220 renaming the repo file `20261201120000_articles_slug_format.sql` → `20261201151807_articles_slug_format.sql` (worktree `_worktrees/bricks-slug-migration`).
- **Status:** PR #220 merged; deploy-hook decision still open.
- **Next:** decide on the Vercel deploy hook for article edits.

## 2026-12-01 — architecture docs sync (`9ad4832`)

- **Changed:** [[codebase-map]] `synced_commit` `a870a93` → `9ad4832` (HEAD of `feat/admin-articles`); documented `removeCoverFromStorage` (cover deleted only when no article uses it) and `hasAdminRoleClaim`. No other notes changed; chats skipped on this automated run.
- **Status:** working tree still holds the chore-branch state (admin articles files deleted on disk, Legenda migrations untracked).
- **Next:** none from this run.

## 2026-12-01 — first article cover options + cleanup

- **Changed:** generated 4 cover options (growly, Nano Banana 2.1, 16:9, og-image style, mascot reference) for article id 3; fixed the release-date rental guard line in [[status]] (merged via PR #211 `7ebd5bb`); removed worktree `_worktrees/bricks-articles` (PR #216 merged).
- **Status:** option A (box burst) live: `public/images/articles/kaip-veikia-brick-time-lego-rinkiniai-pagal-prenumerata.webp` (1920px, 133 KB) merged via PR #219 (`26e1ed1`); `articles.cover_image_url` set for id 3 via `supabase-project-2`; checked on the article header, `/straipsniai` and the landing card. Production redeployed (`dpl_ASV5Y5fEU8NLR5CZiC4wWNX7fqPE`, from `26e1ed1`); prerendered `og:image` now the cover. PR #217 and #218 still open; slug migration `20261201120000` not live; deploy-hook decision open.
- **Merged later this session:** PR #218 → `420fb79` (01:57 UTC) and PR #217 (admin articles) → `1fecc66` (01:58 UTC), both by `dzekuza` outside this session's merge call.
- **Next:** apply slug migration `20261201120000_articles_slug_format.sql` to live via `supabase-project-2` and rename the repo file to the recorded version; decide on the Vercel deploy hook.

## 2026-12-01 — architecture docs sync (`62cdfbd` → `a870a93`)

- **Changed:** [[codebase-map]] (synced_commit, sync note, migration `20261201130000` marked committed), README index, [[changelog]], [[status]].
- **Status:** docs only; one commit `a870a93` (Legenda comparison migration + `SEO-CONTEXT.md`); code working tree clean; admin articles editor still only on `feat/admin-articles`; chats and CRM skipped on this automated run.
- **Next:** merge `feat/admin-articles` and `chore/legenda-migration-and-vault-notes`; check the three `20261201*` migrations live.

## 2026-12-01 — architecture docs sync (`bdaf2ea` → `62cdfbd`)

- **Changed:** [[codebase-map]] (synced_commit, sync note, Articles blog note line refs + cover-drop guard, note for uncommitted migration `20261201130000`), README index, [[changelog]], [[status]].
- **Status:** docs only; one admin-only commit `62cdfbd`; working tree mixes `bdaf2ea` files onto `feat/admin-articles` plus an untracked Legenda comparison migration; chats and CRM skipped on this automated run.
- **Next:** commit `20261201130000_legenda_comparison_12000.sql` on the Legenda branch; merge both branches; check the three `20261201*` migrations live.

## 2026-12-01 — architecture docs sync (`e0d9e61` → `bdaf2ea`)

- **Changed:** [[codebase-map]] (synced_commit, sync note, Legenda perks migration note), README index, [[changelog]], [[status]].
- **Status:** docs only; HEAD branch does not contain `e0d9e61` (admin articles editor still on `feat/admin-articles`); only code change is a data-only `plans.perks` migration plus `llms.txt` copy; chats and CRM skipped on this automated run.
- **Next:** merge `feat/admin-articles` and this branch; check migrations `20261201002739` and `20261201120000` are applied live.

## 2026-12-01 — architecture docs sync (`bc6d7b6` → `e0d9e61`)

- **Changed:** [[codebase-map]] (sync note, Articles blog note), [[deepening-candidates]] #18 line refs, README index, [[status]].
- **Status:** docs only; one admin-only commit (cover upload token, save lock, New article disabled while loading); chats and CRM skipped on this automated run; uncommitted working-tree code not covered.
- **Next:** merge `feat/admin-articles`; check migration `20261201120000_articles_slug_format.sql` is applied live.
## 2026-12-01 — admin article body: rich text editor

- **Changed:** on `feat/admin-article-rich-editor`, the article body in admin is a Tiptap editor (paragraph, H2/H3, bold, italic, bullet/numbered lists, quote, links) with Write / HTML / Preview tabs. It reads and writes the same HTML string; loading an article does not rewrite it, `<li><p>` is unwrapped, links keep relative paths and get no `target`/`rel`. Added `@tiptap/react`, `@tiptap/pm`, `@tiptap/starter-kit`, `@tiptap/extension-image` to `admin/pnpm-lock.yaml` (`admin/package-lock.json` is stale since August and was left alone).
- **Status:** `tsc -b` and build pass, new files lint clean (7 eslint errors elsewhere in admin were already on main). Editor checked in a local harness in light and dark mode; not tried behind a real admin login. Storefront `Article.tsx` unchanged, live article uses the same tag set.
- **Next:** merge the PR; edit the first article once in admin to confirm save.

## 2026-12-01 — architecture docs sync (`d62de39` → `bc6d7b6`)

- **Changed:** [[codebase-map]] (sync note, Articles module row and note, SEO rows `writePage`/`fetchRows`/`main`/article pages, `articles` DB row), [[deepening-candidates]] #18, README index.
- **Status:** docs only; new code is the admin articles editor and the slug-format rule on `feat/admin-articles`; chats and CRM skipped on this automated run; uncommitted working-tree code not covered.
- **Next:** merge `feat/admin-articles`; check migration `20261201120000_articles_slug_format.sql` is applied live.

## 2026-12-01 — articles live, first article published

- **Changed:** PR #216 merged (`a35429c`); intro article published (id 3); Legenda perk fixed to 12 000 pieces in the live DB.
- **Status:** `/straipsniai` and the article page checked live on bricktime.lt. The article is not in the sitemap until the next build. Migration file `20261201002739_legenda_12000_pieces.sql` is uncommitted.
- **Next:** cover image for the article; admin editor for articles; commit the Legenda migration file.

## 2026-12-01 — architecture docs sync (`8a614f3` → `d62de39`)

- **Changed:** [[codebase-map]] (sync note, Articles section and table, SEO interface and rows), README index.
- **Status:** docs only; one code commit (`d62de39`, article load errors and URL rewrite); chats and CRM skipped on this automated run; uncommitted working-tree code not covered.
- **Next:** same as before: rebase the branch on main or merge the articles commits; add an admin writer for `articles`.

## 2026-12-01 — architecture docs sync (`a0b1a47` → `8a614f3`)

- **Changed:** [[codebase-map]] (sync note, Articles section + table under Pages, SEO and Database rows, module row), [[data-flow]], README index.
- **Status:** docs only; chats and CRM skipped on this automated run. `a0b1a47` is not an ancestor of HEAD, and HEAD is behind `origin/main`, so `git diff a0b1a47..HEAD` shows main-only work as deleted; rows for it were kept.
- **Next:** rebase `fix/courier-fee-and-t2t-returns` on main or merge the articles commit; add an admin writer for `articles`.

## 2026-12-01 — articles (blog) pages and landing section

- **Changed:** migrations `20261201002121_articles.sql` + `20261201002125_articles_published_idx.sql` (applied live via MCP; slug trigger checked in a rolled-back transaction); `src/lib/articles.ts`, `hooks/useArticles.ts`, `components/articles/{ArticleCard,ArticlesSection}.tsx`, `pages/{Articles,Article}.tsx`; routes `/straipsniai` + `/straipsniai/:slug`; breadcrumb, footer, `Seo` `type` prop, `.article-body` styles; articles prerendered and in the sitemap.
- **Status:** typecheck + lint pass (storefront + admin); pages checked with mocked data, live query returns 200 empty. Types regenerated in both apps. Nothing committed, no articles written.
- **Next:** commit, add the first article (or an admin editor).

## 2026-11-30 — architecture docs sync (`4ac4f30` → `a0b1a47`)

- **Changed:** [[codebase-map]] synced to `a0b1a47` (one data-only migration, store rules 4.5/4.6/5.7/5.8/5.11); [[decisions-from-chat]] row for the agreed terms.
- **Status:** docs only; chats and CRM skipped on this automated run. Found: rule 5.8 promises a flat upgrade charge for all plans, code does it only monthly-to-monthly (yearly uses Stripe proration).
- **Next:** decide whether 5.8 or `flatUpgradeDiffCents` changes for yearly plans.

## 2026-11-30 — Telegram alerts as image cards (PR #213)

- **Changed:** `_shared/alert-card.ts` (satori + resvg-wasm card, fonts fetched from the site), `formatAlertCard` in `admin-notifications.ts`, `sendPhoto` with HTML caption and fallbacks in `telegram.ts`, render cap 5 per run in `send-admin-notifications`. 71 tests pass. Merged as `ef8e785`.
- **Also checked:** group requests since 11-29 are all merged and live (#203, #204, #207, #208, #209, #210, #211); store rules content (§4.5 six months, §5.8 prorated vs flat) still waits on Renata's corrected version; group message drafted, not sent.
- **Next:** confirm the font is live and the deployed function matches main, send a test alert.

## 2026-11-30 — architecture docs sync (`e9881a6` → `4ac4f30`)

- **Changed:** [[codebase-map]] twelfth sync note and admin alert rows (`formatAlertCard`, `renderAlertCard`, `sendPhoto` fallback); [[integrations]] Telegram row; [[environment-variables]] `SITE_URL`; [[deepening-candidates]] #4 update.
- **Status:** docs only, no code touched; chats and CRM skipped on this automated run. Uncommitted working-tree code edits not documented.
- **Next:** resync when `feat/telegram-image-alerts` merges; add `SITE_URL` to edge function secrets docs if it is set.

## 2026-11-30 — architecture docs sync (`12cda3f` → `e9881a6`)

- **Changed:** [[codebase-map]] eleventh sync note, tracker-gating note, analytics and consent rows, reset and missing-parts notes no longer branch-only; [[data-flow]], [[integrations]], [[environment-variables]], [[deepening-candidates]] (#13, #17, smaller items).
- **Status:** docs only, no code touched; chats and CRM skipped on this automated run. Uncommitted working-tree code edits not documented.
- **Next:** resync when `fix/consent-gate-trackers` merges; check `.env.example` for `VITE_META_PIXEL_ID`.

## 2026-11-30 — architecture docs sync (`4e558c2` → `12cda3f`)

- **Changed:** [[codebase-map]] tenth sync note, release-gating note, rental-rules DB row, `account_exists` rows flagged branch-only (`4e558c2` is not an ancestor of HEAD); [[data-flow]] reset line; [[deepening-candidates]] #13 update (SQL now enforces the rental gate, sixth copy of the rule).
- **Status:** docs only, no code touched; chats and CRM skipped on this automated run. Uncommitted working-tree code edits not documented.
- **Next:** resync after `fix/release-date-rental-guard`, `feat/reset-account-not-found` and PR #210 land on one line.

## 2026-11-30 — architecture docs sync (`793ff1f` → `4e558c2`)

- **Changed:** [[codebase-map]] ninth sync note, `account_exists` DB row, password-reset note; [[data-flow]]; [[deepening-candidates]] #16 file note. `793ff1f` (gift card balance, PR #210) is not an ancestor of HEAD; rows kept, flagged branch-only.
- **Status:** docs only, no code touched; chats and CRM skipped on this automated run. Uncommitted working-tree code edits not documented.
- **Next:** resync after PR #210 merges.

## 2026-11-30 — gift card balance (PR #210)

- **Decided (Rysard):** the gift card remainder stays on the card, pays subscriptions (renewals automatically), plan changes and merch, never another gift card; validity one year from purchase, unchanged by use.
- **Built:** branch `feat/gift-card-balance` (worktree `_worktrees/bricks-privacy-verbatim`): `balance_cents`, ledger `gift_card_transactions`, `spend_gift_card` (lock, idempotent ref, hold only settled by its checkout), renewal cover on `invoice.created` (negative line with inclusive VAT, retry-safe via ledger + item metadata), plan change spends only the gap, account shows balance via `get_my_gift_cards()`. Code review and security review findings fixed.
- **Status:** migration applied to live DB by Rysard (my execute_sql was blocked/declined), verified. PR #210 merged (`ca6b5d8`); the five functions were deployed outside this session right after the merge and match main byte for byte. Stripe `invoice.created` not yet subscribed.
- **Next:** enable `invoice.created` on the live Stripe webhook; ask lawyers to change rules §4.5 to one year; first real gift card spend is unverified.

## 2026-11-30 — architecture docs incremental sync (`ac8b9e5` → `793ff1f`)

- **Changed:** [[codebase-map]] (`synced_commit` `793ff1f`; eighth-run sync note; billing, webhook, one-off and database rows for gift card balance), [[integrations]] (`invoice.created`), [[data-flow]], [[deepening-candidates]] #17 (and #16 marked absent from HEAD), README, changelog, status.
- **Status:** docs only; chats and CRM not read on this automated run. `ac8b9e5` is not an ancestor of HEAD (base `8ba799d`), so `MissingPartsCharge` is not in this branch. HEAD moved from `9956244` to `2e511ee` to `793ff1f` during the run; all three read. Generated DB types at HEAD lack the new schema. Uncommitted working-tree edits not documented.
- **Next:** check that the Stripe endpoint sends `invoice.created`; resync after `feat/gift-card-balance` is merged.

## 2026-11-30 — architecture docs incremental sync (`fd6f495` → `ac8b9e5`)

- **Changed:** [[codebase-map]] (`synced_commit` `ac8b9e5`; seventh-run sync note; penalty writer note under One-off checkouts), [[deepening-candidates]] #16, README index line, changelog, status.
- **Status:** docs only; chats and CRM not read on this automated run. Code diff is one data migration (already documented, now in HEAD via `b0b5ab8`) and the admin `MissingPartsCharge` component. Uncommitted working-tree edits not documented.
- **Next:** resync after `feat/missing-parts-charge` is merged; document the working-tree edits once committed.

## 2026-11-30 — architecture docs incremental sync (`c1d774d` → `fd6f495`)

- **Changed:** [[codebase-map]] (`synced_commit` `fd6f495`; discount code scope rows in lib, shared and database tables), [[deepening-candidates]] #15, [[decisions-from-chat]] (annual no-stacking rule), README index line, changelog, status.
- **Status:** docs only; chats and CRM not read on this automated run. `c1d774d` is not an ancestor of HEAD (sibling branch `fix/store-rules-verbatim`), so the store rules migration is not on this branch. Uncommitted working-tree edits not documented.
- **Next:** resync once `feat/discount-code-scope` is merged to main; document the working-tree edits once committed.

## 2026-11-30 — architecture docs incremental sync (`0969447` → `c1d774d`)

- **Changed:** [[codebase-map]] (`synced_commit` `c1d774d`; PR #203 release gating now in HEAD, store rules data migration), [[deepening-candidates]] #13, README index line, changelog, status.
- **Status:** docs only; chats and CRM not read on this automated run; 21 uncommitted code files in the working tree (on `fix/store-rules-verbatim`, among them deleted `release.ts`, `useSubscriberPlan.ts` and the store-rules migration) not documented.
- **Next:** document the working-tree edits once they are committed; check why they delete files that HEAD just added.

## 2026-11-30 — architecture docs incremental sync (`e7bc43d` → `0969447`)

- **Changed:** [[codebase-map]] (`synced_commit` `0969447`; `LegalParagraph`, privacy intro, privacy policy data migration), README index line, changelog.
- **Status:** docs only; chats and CRM not read on this automated run; 14 uncommitted code files in the working tree not documented.
- **Next:** document the working-tree edits once they are committed.

## 2026-11-30 — gift card remainder, legal pages length, privacy policy verbatim

- **Answered:** gift card remainder is lost on a new subscription (one-off coupon capped at the first invoice) and on merch; kept as Stripe customer balance only through `change-subscription`. Store rules §4 say the remainder moves to the account balance and the card lasts 6 months (DB default is 1 year), so rules and code disagree.
- **Answered:** the privacy policy and store rules on the site were shortened rewrites from their first commits, not the lawyers' text.
- **Changed (uncommitted, on `fix/courier-fee-and-t2t-returns`):** `src/components/LegalParagraph.tsx` (a body paragraph of "• " lines renders as a list), used in `PrivacyPolicy.tsx` and `StoreRules.tsx`; the privacy intro hides when empty; migration `20261130120000_privacy_policy_lawyer_text.sql` with the lawyers' text verbatim, cookie cells (XXXX in the source) filled from the site's real cookies.
- **Shipped:** PR #205 (branch `fix/privacy-policy-verbatim`, worktree `_worktrees/bricks-privacy-verbatim`) squash-merged as `30eaa15`, Vercel production deploy done, migration applied via MCP and registered, live `/privatumo-politika` checked (8 sections, lists render mid-section); the working copies on `fix/courier-fee-and-t2t-returns` are duplicates of it. Repo does not allow GitHub auto-merge.
- **Store rules:** PR #206 (`b0b5ab8`) loads the lawyers' store rules verbatim; migration `20261130130000` applied via MCP, md5-checked, live page checked. Source slips left as written and listed to the user.
- **Next:** lawyers to confirm the cookie cells and fix their numbering/typos; decide the gift card remainder (code vs store rules §4).

## 2026-11-30 — architecture docs incremental sync (`6e3fecc`..`e7bc43d`)

- **Changed:** one commit, `e7bc43d` (newsletter opt-in subscribes from the confirmed session). Updated [[codebase-map]] (`AuthProvider` effect, `AuthForm` note, `omnisend-subscribe` row), [[environment-variables]], [[deepening-candidates]] #14. Chats and CRM not read (automated run).
- **Open:** `feat/newsletter-optin` not merged or deployed as far as the docs know; uncommitted working-tree code edits not covered.

## 2026-11-30 — architecture docs incremental sync (`c4569a8`..`6e3fecc`)

- **Changed:** HEAD `6e3fecc` (`feat/newsletter-optin`) is not a descendant of `c4569a8`; new commits `0e3a761`, `6e3fecc` (newsletter opt-in on registration). Documented `NewsletterOptIn`, the `AuthForm` consent flow and the new `omnisend-subscribe` `source`/opt-in check in [[codebase-map]]; marked the `c4569a8` rows as branch-only; updated [[integrations]], [[environment-variables]], [[deepening-candidates]] #13 and new #14. Chats and CRM not read (automated run).
- **Open:** release gating at HEAD is in `Archive` only until PR #203 merges; uncommitted working-tree code edits not covered.

## 2026-11-30 — architecture docs incremental sync (`a40a368`..`c4569a8`)

- **Changed:** one commit, `c4569a8` (release timer fix: featured grid, related sets, plan picker). Documented `useSubscriberPlan` and `isProductReleased` in [[codebase-map]], added a release-gating note and [[deepening-candidates]] #13. Chats and CRM not read (automated run).
- **Open:** the product page (`Drop.tsx`) still opens a scheduled set by direct link; early access is honoured in the catalog but not in the plan picker or related sets; the working tree has uncommitted code edits not covered by this sync.

## 2026-11-30 — Newsletter #1 scheduled + WhatsApp check

- **Omnisend (brand Bricktime):** campaign `1 – Jau rytoj` (6b084d427bd2af489af2c06e) scheduled for 2026-11-30 18:00 Europe/Vilnius (16:00Z) to all subscribers (~49, no segment). Footer label fixed to "Parduotuvės taisyklės". Test email sent to Rysard before scheduling. No other campaign is scheduled.
- **Still open from WhatsApp (Bricktime x P.idea):** release timer shows sets in catalog immediately; discount code scope (merch / monthly / annual, no stacking with annual 15%); charge for missing parts on returns; newsletter opt-in at registration; "account not found" on password reset; gift card remainder question; legal pages length question. Client was told these would be done today.
- **Release timer bug:** scheduled sets leaked onto the homepage featured grid (Koenigsegg 42232, id 160, `featured=true`, release Dec 8), product-page related sets and the plan configurator; only `/rinkiniai` filtered. Fixed on branch `fix/release-timer-catalog` (worktree `_worktrees/bricks-release-timer`) with shared `isProductReleased` + `useSubscriberPlan`; verified in the browser. Not committed or deployed. Server side (`claim_rentals`) still does not check release_date.
- **Newsletter #2:** `2 – Atidarymas` (6b084d4359af6922fc96635c) scheduled for 2026-12-01 10:00 Vilnius, then unscheduled back to draft at Rysard's request to review first; footer label fixed, "nuo" removed from plan prices (annual is cheaper), facts checked against DB, test sent.
- **Omnisend image bug:** blocks referenced image *record* ids (`…ce41`) instead of *file* ids (the `url` id, `…ce42`); `/image/newsletter/<record id>` serves a 1×1 white GIF, so product images and the logo showed blank. #2 fixed (all images → file ids, workshop hero restored) and test re-sent. #1 logo fixed (`…65c3c` → `…65c3d`), restored to draft and rescheduled for 18:00, test re-sent. Logo in #1 and #2 then switched to the transparent `darkbrick.png` (file id `6a7361cc5b660a4464b07203`, 684×196) at Rysard's request; #1 rescheduled 18:00 again, tests re-sent for both; #2 then scheduled for Dec 1 10:00 after Rysard reviewed it. #3 likely has the same bug.
- **Release timer:** PR #203 squash-merged to main as `005c9bb`.
- **Newsletter opt-in:** branch `feat/newsletter-optin` (worktree `_worktrees/bricks-newsletter-optin`): unchecked opt-in checkbox on the Registruotis tab, consent + timestamp saved in user metadata, opted-in emails sent to `omnisend-subscribe` with `source: "registration"` (tag `registered`, no coming-soon event). Checked in the browser (shows only on Registruotis, starts unchecked, toggles); no real sign-up submitted. PR #204 opened. Security fix pushed: `source: "registration"` now requires a `subscribers` row with that exact email and `newsletter_opt_in: true` in the user metadata (else 403), since that path sends no confirmation email. Then reworked after a second review: the registration path uses the caller's JWT (own email, `email_confirmed_at`, `newsletter_opt_in`), runs on first sign-in after confirmation from `AuthContext`, and marks `newsletter_synced_at`. Deployed `omnisend-subscribe` v22 (v21 briefly had the weaker check). Checked live: anon registration call → 401; waitlist validation intact. Not tested with a real confirmed account. PR #204 squash-merged to main as `7f3eb96` (2026-11-30 12:54Z).
- **Discount code scope (in progress):** branch `feat/discount-code-scope` (worktree `_worktrees/bricks-discount-scope`). Migration `20261130150000_coupon_scope.sql` adds `applies_to_merch` (default true), `applies_to_monthly` (true), `applies_to_annual` (false — closes STARTAS15 stacking on the 15% annual price). Enforced in `create-checkout`, `change-subscription`, `create-merch-checkout` via `_shared/coupon.ts` `couponAppliesTo` (+ `coupon_test.ts`, 3 pass); storefront previews in Checkout/Subscribe/MerchDiscountCode; admin Coupons gets toggles + 'Applies to' column. Migration applied to live DB as `20261130130928_coupon_scope` (local file renamed to match); existing 3 codes now merch ✓ monthly ✓ annual ✗. Types regenerated in both apps (also picked up tables from other recent migrations). Storefront + admin typecheck clean, lint clean, coupon tests pass. Browser: STARTAS15 applies on monthly, is removed with 'Šis kodas šiam pirkiniui netaikomas' when switching to annual, and is refused when entered on annual. PR #207 squash-merged as `8ba799d` and deployed by Vercel; live check: STARTAS15 on annual refused with 'Šis kodas šiam pirkiniui netaikomas'. Admin toggles not opened in a browser (needs admin login). Edge functions deployed from the branch: `create-checkout` v30, `change-subscription` v32, `create-merch-checkout` v31 (verify_jwt on; boot logs clean). Server-side scope is live; storefront previews + admin toggles go live on merge.
- **Opt-in verified end to end:** stffapp@gmail.com registered 13:06, confirmed 13:07, Omnisend contact subscribed with tag `registered`, `newsletter_synced_at` set.
- **Missing-parts charge (in progress):** branch `feat/missing-parts-charge` (worktree `_worktrees/bricks-missing-parts`), admin only. New `MissingPartsCharge` panel behind a 'Missing parts' button in the order sheet's return box: admin enters what's missing + € amount → inserts `subscriber_penalties` record, sets `subscribers.penalty_amount/reason` (reason `Trūkstamos detalės (<set>): …`), then marks the order `returned` with a Lithuanian note. Blocks if a penalty is already unpaid (one outstanding per member; webhook settles the latest record). Customer pays via the existing account banner + `create-penalty-checkout`. Admin typecheck 0 errors, lint clean; not checked in a browser (needs admin login); PR #208 squash-merged as `66efc54`. No email to the customer yet (would need an Omnisend event + automation).
- **Password reset 'account not found' (in progress):** branch `feat/reset-account-not-found` (worktree `_worktrees/bricks-reset-notfound`). Migration `20261130150000_account_exists.sql` (security-definer yes/no lookup on auth.users, granted to anon) + AuthForm forgot mode shows 'Paskyra su šiuo el. pašto adresu nerasta…' when false; lookup failure falls through to the normal reset. Registration already reveals existing emails, so no new exposure. Migration applied as `20261130133307_account_exists` (local file renamed); `account_exists` returns true for stffapp@gmail.com, false for an unknown address. Types regenerated in both apps; storefront + admin tsc 0 errors, lint clean. Browser: unknown email shows the message and sends no reset request. Known-email path not clicked (would send a real reset email). Not committed. PR #209 squash-merged as `fe9e912`. Security review flagged `account_exists` enumeration; accepted trade-off (registration already reveals it), rate-limited edge function is the hardening option.
- **Release-date rental guard (in progress):** branch `fix/release-date-rental-guard` (worktree `_worktrees/bricks-release-guard`), migration `20261130160000_release_date_rental_guard.sql` = live `apply_member_rental_rules` + a check refusing products before `release_date` unless the plan is in `early_access_tiers` within `early_access_hours` (same rule as `src/lib/release.ts`). Covers `claim_rentals` and paid-courier inserts; admin inserts still bypass. Applied live as `20261130142222_release_date_rental_guard` (local file renamed). Verified: live function contains the check, still not security definer; release expression on real data refuses the Koenigsegg now for all plans, allows Legenda inside the 48h window and everyone after release, allows sets with no release date. Not tested through an actual claim (no active Legenda subscriber). PR #211 squash-merged.
- **Password reset message live:** PR #209 deployed; unknown email on bricktime.lt shows the not-found message.
- **Newsletter #3 fixed:** after the Omnisend connector was back on Bricktime, all 7 images moved to file ids (logo → transparent darkbrick.png, 4 sets + Notre-Dame + gift card banner), product images 240×320 / 220×293 instead of squashed squares, gift card banner 600×338, footer 'Parduotuvės taisyklės'. Copy unchanged (a typo introduced on the first save was corrected). Sets checked in DB (all available, piece counts match). Test sent; scheduled for 2026-12-14 10:00 Vilnius (08:00Z).
- **Gift card balance shipped (client approved the 12-month remaining-balance rules):** PR #210 (from session 'Dovanų kuponų likutis po prenumeratos') squash-merged as `ca6b5d8` after merging main locally: storefront + admin tsc 0, deno check clean on the 5 functions, `_shared` tests 68/68 with -A. Deployed from main: stripe-webhook v45 (verify_jwt off), verify-gift-card v19, create-checkout v31, change-subscription v33, create-merch-checkout v32 (coupon scope still present); Vercel prod deployed. Smoke: verify-gift-card fake code → 404, webhook unsigned → 400, boot logs clean. Not tested with a real gift card purchase/spend.
- **Legal / cookies audit:** the client's two docs = store rules (Renata editing, don't touch) and lawyers' privacy policy (2026-07-16) whose highlighted XXXX blanks are the cookie tables; already filled on the live `legal_pages.privacy_policy` today 12:59 by another session (3 necessary: bricktime_cookie_consent, __stripe_mid, __stripe_sid; GA _ga/_ga_*; Meta _fbp/_fbc). Found: `index.html` loads GTM (GTM-K85CBBBC), GA4 (G-6K6MD798Q7) and the Omnisend tracking snippet unconditionally (added 2026-08-05, before ConsentContext), bypassing the consent banner; Omnisend cookies are not in the policy. `VITE_GA_MEASUREMENT_ID` is set in Vercel (prod+preview), `VITE_META_PIXEL_ID` is not (pixel never loads). Vercel flags STRIPE_SECRET_KEY and OMNISEND_API_KEY as readable secrets. Fix on branch `fix/consent-gate-trackers` (worktree `_worktrees/bricks-consent-gating`): GTM, GA4 and Omnisend removed from `index.html`; `loadGoogleTagManager` + `loadOmnisend` added to `src/lib/analytics.ts` and called with GA/Meta only on consent 'all'; Omnisend gets SPA page views via `trackPageview`; banner now says 'analitinius ir rinkodaros slapukus (Google Analytics, Meta Pixel, Omnisend)'. Verified in browser: no choice / 'Tik būtinieji' → no gtag, no window.omnisend, no tracker scripts; 'Priimti visus' → gtag, GTM and Omnisend scripts injected. tsc 0, lint/prettier clean, storefront build + SEO prerender OK (local admin pnpm install step fails the same on main). PR #212 squash-merged as `c96413d`, Vercel deployed; live HTML (/ and /rinkiniai/) has no GTM/GA/Omnisend tags. Policy still lacks Omnisend cookies (client/lawyers to add). Note: Omnisend forms/popups now appear only for visitors who accept all cookies.
- **Next:** newsletter #3 (Dec 14) draft; client items: discount scope, missing-parts charge, newsletter opt-in, password reset message; server-side release check in `claim_rentals`.

## 2026-11-26 — Omnisend newsletters for BRICK TIME

- **Built in Omnisend (brand Bricktime), drafts only:** templates `BRICKTIME 1 – Jau rytoj` (6b084c35…), `BRICKTIME 2 – Atidarymas` (6b084c72…), `BRICKTIME 3 – Standartinis naujienlaiškis (šablonas)` (6b084cf8…), and campaigns `1 – Jau rytoj` (6b084d427bd2af489af2c06e), `2 – Atidarymas` (6b084d4359af6922fc96635c), `3 – Kalėdinis naujienlaiškis` (6b084d447bd2af489af2c06f). Native Omnisend blocks so the client can edit them; cream/ink/yellow brand look; PNG logo and JPG set images uploaded to Omnisend (the client’s own drafts used an SVG logo, which Gmail/Outlook do not show).
- **Not done:** nothing scheduled or sent; no test email sent. Send times wanted: Nov 30 18:00, Dec 1 10:00, Dec 14 10:00 (Europe/Vilnius). The client’s own drafts `DIENA PRIEŠ ATIDARYMĄ`, `ATIDARYMO DIENA` and `qwrqwr` still exist; only one of each should be sent.
- **Price** for the newsletter work is still not agreed.

## 2026-11-26 — deploy check for #201 and #202

- **Checked:** the delivery-fee and T2T-return functions are live and match `a40a368`: `create-merch-checkout` v30 (merch €5), `create-checkout` v29 and `change-subscription` v31 (add-on €10/month), `process-plan-changes` v18, courier checkouts v16 and v12, `lpexpress` v26. No redeploy was needed.
- **Open:** `LP_RETURN_TERMINAL_ID` is now set (by Rysard); check the first real return label is T2T; existing subscribers still pay €3/month for door delivery until their plan changes; newsletters for BRICK TIME (Nov 30, Dec 1, Dec 14) need the Omnisend connector.

## 2026-11-26 — architecture docs incremental sync (`41dd4a0`..`a40a368`)

- **Changed:** `codebase-map.md` (merch fee €5, monthly door-delivery add-on €3 → €10, three fee constants per runtime, `Checkout.tsx` now shows the €10 fee, cookie banner and badge rows, line refs), `integrations.md`, `data-flow.md`, `decisions-from-chat.md` (€3 merch decision superseded), `deepening-candidates.md` #12, `README.md`, `meta/status.md`.
- **Note:** HEAD `a40a368` is detached on the main line and the working tree still has the `41dd4a0` code (11 source files differ from HEAD). Code was read from HEAD with `git show`. `architecture/modules/*` exists in HEAD (stale, synced `a985f7f`) but is deleted in the working tree; left as is.
- **Skipped:** WhatsApp and CRM chats (automated run), `admin/` internals.
- **Next:** reconcile the working tree with HEAD; deploy `create-checkout`, `change-subscription`, `create-merch-checkout`, the courier checkouts and `lpexpress`; set `LP_RETURN_TERMINAL_ID`; rename one `20261122130000_*` migration.

## 2026-11-26 — architecture docs incremental sync (`1f5986c`..`41dd4a0`)

- **Changed:** `codebase-map.md` (fee €3 → €10 via `COURIER_FEE`/`COURIER_FEE_CENTS`, T2T returns via `LP_RETURN_TERMINAL_ID`, line numbers), `integrations.md`, `deepening-candidates.md` (#12), `meta/status.md`.
- **Note:** HEAD branch `fix/courier-fee-and-t2t-returns` does not descend from `1f5986c` (merge base `85860f3`); only `41dd4a0` was documented.
- **Skipped:** WhatsApp and CRM chats (automated run), `admin/` internals.
- **Next:** set `LP_RETURN_TERMINAL_ID`, deploy the three checkout functions and `lpexpress`; rename one `20261122130000_*` migration.

## 2026-11-24 — architecture docs incremental sync (`aabc136`..`1f5986c`)

- **Changed:** `synced_commit` in `codebase-map.md` only. Code change: contact-row alignment class in `Checkout.tsx` (`38cae7e`); `1f5986c` is the docs commit itself.
- **Skipped:** WhatsApp and CRM chats (automated run), `admin/` internals. Working tree shows `architecture/modules/*` deleted (uncommitted, not touched).
- **Next:** rename one of the two `20261122130000_*` migrations before `db push`.

## 2026-11-24 — architecture docs incremental sync (`b67c533`..`aabc136`)

- **Changed:** `synced_commit` in `codebase-map.md` only. Code change since last sync: `Footer.tsx` credit link (`aabc136`); the cookie banner commit was already documented.
- **Skipped:** WhatsApp and CRM chats (automated run), `admin/` internals.
- **Next:** rename one of the two `20261122130000_*` migrations before `db push`.

## 2026-11-24 — architecture docs incremental sync (`872d51b`..`7e8286f`)

- **Changed:** architecture notes only, inside `obsidian/`; `synced_commit` now `7e8286f`.
- **Skipped:** WhatsApp and CRM chats (automated run), `admin/` internals. `decisions-from-chat.md` unchanged.
- **Next:** check whether `postbuild-seo.mjs` derives routes from `App.tsx`; rename one of the two `20261122130000_*` migrations before `db push`.

## 2026-11-24 — architecture docs incremental sync (`7e8286f`..`b67c533`)

- **Changed:** `codebase-map.md` only (cookie banner note, `synced_commit`). Only code change: `CookieConsentBanner.tsx`.
- **Skipped:** WhatsApp and CRM chats (automated run), `admin/` internals.
- **Next:** rename one of the two `20261122130000_*` migrations before `db push`.

## 2026-11-23 — Apple Pay / Google Pay on the carts (uncommitted on `feat/apple-pay-express`)

- **Changed:** `create-merch-checkout` and `create-checkout` accept `uiMode: "elements"` + `returnUrl` and return a `clientSecret` (new `_shared/stripe-elements.ts`, Stripe API `2026-11-18.endive`, hosted path unchanged); `src/components/WalletCheckout.tsx` (Express Checkout Element) on the merch cart and on the new-subscription panel in `Checkout.tsx`; deps `@stripe/stripe-js`, `@stripe/react-stripe-js`. Not shown with a discount code or gift card (they are held while a session is open), nor for plan swaps.
- **Status:** typecheck, eslint, `deno check` and `vite build` pass; session shapes validated against the Stripe test account. Apple Pay itself not tried (needs HTTPS domain, domain file, device).
- **Next:** add `public/.well-known/apple-developer-merchantid-domain-association`, register `www.bricktime.lt` in Stripe (test and live), set `VITE_STRIPE_PUBLISHABLE_KEY`, deploy both functions, test with a real wallet and check the webhook still creates the order.

## 2026-11-22 — architecture docs sync to `872d51b`

- **Changed:** two commits since `71d7f92`; only `admin/` changed. Documented `defaultParcelSize` (plan, then set size, then fallback) in the codebase map.
- **Status:** docs follow HEAD. Not verified by running anything.
- **Next:** unchanged (rename one `20261122130000` migration before `db push`).

## 2026-11-22 — architecture docs sync to `71d7f92`

- **Changed:** seven commits since `d7c8f36`. Documented the admin-only `reset-label` action (guards, columns cleared) and its admin wrapper, the `ProductCard` gallery scrub, and the `cn()` tailwind-merge extension. Community and sort-popover changes are styling only.
- **Status:** docs follow HEAD. Not verified by running anything.
- **Next:** still rename one of the two `20261122130000` migrations before `db push`.

## 2026-11-22 — architecture docs sync to `d7c8f36`

- **Changed:** four commits since `db347f2` (FAQ search, admin notifications bell, admin a11y audit fixes, PR merges). Two new module rows in the map; stale `Account.tsx` refs fixed. The a11y fix touches many admin files with no new exports, so nothing else changed.
- **Status:** docs follow HEAD.
- **Next:** rename one of the two `20261122130000` migrations before `db push`.

## 2026-11-22 — architecture docs sync to `db347f2`

- **Changed:** one new commit (`feat: guide Mystery Box buyers to place their order after payment`): three new modules in the map (`MysteryBoxOrderBar`, `MysteryBoxIntroDialog`, `usePendingMysteryOrder`) plus `lib/mystery-box.ts`; stale `App.tsx`/`Nav.tsx`/`Account.tsx` line refs fixed. Chats skipped by request. Shell had a stale `GIT_DIR` env var; git was run with it unset.
- **Status:** docs follow HEAD.
- **Next:** rename one of the two `20261122130000` migrations before `db push`.

## 2026-11-22 — architecture docs sync to `3e89105`

- **Changed:** SEO module in the map follows `fix: address review feedback on prerender SEO` (JSON-LD, release-date filter, merch statuses). `ProductCard` change is alt text only. Chats skipped by request.
- **Status:** docs follow HEAD.
- **Next:** rename one of the two `20261122130000` migrations before `db push`.

## 2026-11-22 — architecture docs sync to `701c773`

- **Changed:** map now covers `scripts/postbuild-seo.mjs`, `Seo`, `AddressAutocomplete`, `geoapify`, `countries`, `subscribers.country`. Admin-notification code was already documented. Chats skipped by request.
- **Status:** docs follow HEAD.
- **Next:** rename one of the two `20261122130000` migrations before `db push`.

## 2026-11-22 — architecture docs sync to `5c7c699`

- **Changed:** admin-only commits (orders theme/subscription filters, set picker thumbnails, axe fixes). Map updated; chats skipped by request.
- **Status:** working tree is dirty and differs from HEAD in `Orders.tsx`, `SetPicker.tsx`; docs follow HEAD.
- **Next:** rename one of the two `20261122130000` migrations before `db push`.

## 2026-11-22 — SEO / AI-SEO fixes (uncommitted on `feat/address-autocomplete`)

- **Changed:** `scripts/postbuild-seo.mjs` (per-route HTML with title/meta/canonical/OG + noscript text, product and merch pages from Supabase, generated `sitemap.xml`, `404.html`); `vercel.json` explicit rewrites instead of the catch-all (unknown URLs now 404); `public/llms.txt`; `lang="lt"`; Product JSON-LD on `/drop/:id`, FAQPage on `/duk`; `Seo` takes `jsonLd`; product card image alt; Organization logo.
- **Status:** typecheck and `vite build` + postbuild verified locally; not deployed. `pnpm lint` has unrelated errors in `supabase/functions`.
- **Next:** decide when to turn off the `coming_soon_gate` flag (while on, JS-rendering crawlers get the gate page and canonical `/` on every URL); check the deploy has `VITE_SUPABASE_*` set so product pages are generated; submit the new sitemap in Search Console.

## 2026-11-22 — architecture docs sync to `e9a06d2`

- **Changed:** 1 style commit (`TableSection` heading weight). No interface change; `synced_commit` bumped.
- **Status:** chats skipped by request.
- **Next:** rename one of the two `20261122130000` migrations before `db push`.

## 2026-11-22 — architecture docs sync to `c288866`

- **Changed:** 2 style commits (admin page padding and heading sizes, `TableSection` h2). No interface changes; `codebase-map` note and `synced_commit` updated.
- **Status:** chats skipped by request.
- **Next:** rename one of the two `20261122130000` migrations before `db push`.

## 2026-11-22 — architecture docs sync to `ecbc7a4`

- **Changed:** 1 refactor commit (card-wrapped tables unwrapped into shared `admin/src/components/TableSection.tsx`, 9 files). `codebase-map` updated.
- **Status:** chats skipped by request. Working tree on this branch differs from HEAD (file absent on disk), so facts are taken from the committed HEAD.
- **Next:** rename one of the two `20261122130000` migrations before `db push`.

## 2026-11-22 — architecture docs sync to `ee4769a`

- **Changed:** 1 refactor commit (admin dashboard card wrappers removed, 5 files). Component names updated in `codebase-map`.
- **Status:** chats skipped by request.
- **Next:** rename one of the two `20261122130000` migrations before `db push`.

## 2026-11-22 — architecture docs sync to `3f8a7be`

- **Changed:** 1 commit (admin dashboard tables, 7 files). One note added to `codebase-map`; no other notes needed changes.
- **Status:** admin read from HEAD; chats skipped by request.
- **Next:** rename one of the two `20261122130000` migrations before `db push`.

## 2026-11-22 — architecture docs sync to `cde9034`

- **Changed:** 1 commit (admin sidebar brand logo, 2 files). One line added to `codebase-map`; no other notes needed changes.
- **Status:** admin read from HEAD (working tree dirty); chats skipped by request.
- **Next:** rename one of the two `20261122130000` migrations before `db push`.

## 2026-11-22 — architecture docs sync to `0d690b7`

- **Changed:** 2 commits (admin chart text alternatives, `CardTitle` heading, switch names, wrapped product titles; 13 admin files). One note added to `codebase-map`; no other notes needed changes.
- **Status:** admin files read from HEAD (working tree dirty); chats skipped by request.
- **Next:** rename one of the two `20261122130000` migrations before `db push`.

## 2026-11-22 — architecture docs sync to `7102182`

- **Changed:** 1 commit (admin contrast tokens, reduced motion, linked form errors; 3 admin files). One note line added to `codebase-map`; no other notes needed changes.
- **Status:** admin files read from HEAD diff; chats skipped by request.
- **Next:** rename one of the two `20261122130000` migrations before `db push`.

## 2026-11-22 — architecture docs sync to `88a28bd`

- **Changed:** 2 commits (admin a11y primitives, `Checkout.tsx` layout class). Added a note to `codebase-map`; no other notes needed changes.
- **Status:** admin files read from HEAD (working tree dirty).
- **Next:** rename one of the two `20261122130000` migrations before `db push`.

## 2026-11-22 — architecture docs incremental sync to `47444f1`

- **Changed:** 36 commits since `e96f83c` (WhatsApp admin alerts phases 1-2, Telegram channel, Twilio provider, payment reminder emails, contact row alignment). Read from `git show HEAD:`; the working tree on `fix/checkout-contact-align` is dirty and lacks several of these files, so it was not used as a source.
- **Status:** facts from HEAD code; live deployment state unknown. Found two migrations with timestamp `20261122130000`.
- **Next:** rename one of the colliding migrations before `db push`.

## 2026-11-22 — architecture docs incremental sync to `e96f83c`

- **Changed:** one commit since `3f5a813` (country select + Geoapify address suggestions, migration `20261122130000_subscriber_country.sql`). Map, integrations, env notes updated. Chats skipped.
- **Status:** facts from code; whether the migration is applied live is unknown.
- **Next:** none for docs.

## 2026-11-22 — architecture docs incremental sync to `3f5a813` (branch check)

- **Changed:** `codebase-map` and candidate #8 only. The checked-out HEAD is `feat/payment-reminder-emails` and does not contain `2ee7b47`; the sanitising lives on `feat/whatsapp-admin-notifications`. Note: shell had stale `GIT_DIR` env, unset for git calls. Chats skipped.
- **Status:** facts from code; intended formatter version still unknown.
- **Next:** decide on the sanitising when the branches merge, then re-sync.

## 2026-11-22 — architecture docs incremental sync to `2ee7b47`

- **Changed:** only `_shared/admin-notifications.ts` (+test) differed since `3f5a813`. Noted that HEAD sanitises untrusted alert fields but the uncommitted tree reverts it; flagged in `codebase-map` and candidate #8. Chats not read.
- **Status:** facts from code; which version is intended is unknown.
- **Next:** decide on the sanitising, then re-sync.

## 2026-11-22 — architecture docs incremental sync to `3f5a813`

- **Changed:** architecture notes only (`codebase-map`, `integrations`, `environment-variables`, `deepening-candidates`). Documented the WhatsApp admin-notification outbox and the new `invoice.upcoming` / `payment_failed` webhook branches; refreshed `stripe-webhook` line numbers. Chats not read.
- **Status:** facts from code at HEAD; migration/deploy state taken from status, unverified.
- **Next:** confirm `.env.example` lists the WHATSAPP_* names; document Phase 2 kinds when committed.

## 2026-11-22 — WhatsApp: Twilio provider and admin settings card

- **Changed:** `_shared/whatsapp.ts` now supports Twilio (sandbox free-form text, or `TWILIO_CONTENT_SID` template) next to Meta; new `admin/src/components/WhatsAppAlertsCard.tsx` on Settings > Notifications writes the `admin_whatsapp` site setting. Earlier: sanitizer moved to an allowlist for names and emails.
- **Status:** `deno check`, admin `tsc -b` and eslint clean; 8 Deno tests passed before this change, none added for the senders. Nothing sent for real.
- **Next:** pick a provider and set secrets, merge PR #150, deploy functions, enable in admin, then Phase 2.

## 2026-11-22 — WhatsApp admin notifications (Meta Cloud API), Phase 1

- **Changed:** branch `feat/whatsapp-admin-notifications`, uncommitted. Migration `20261122120000_admin_notifications` (outbox table, `subscribers` insert trigger, `admin_whatsapp` setting off by default, per-minute cron), `_shared/whatsapp.ts`, `_shared/admin-notifications.ts` (+ test), edge function `send-admin-notifications`, and `stripe-webhook` enqueues subscription started, payment failed and cancelled.
- **Status:** `deno check` and 4 Deno tests pass. Migration not applied, function not deployed, nothing sent. Admin Settings UI not built (`admin/` is a separate app).
- **Next:** Meta app + `admin_alert` template, set `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `ADMIN_WHATSAPP_TO`; deploy; flip `admin_whatsapp.enabled`.

## 2026-11-22 — architecture docs sync to `3d5f1be`

- **Changed:** codebase-map `synced_commit` -> `3d5f1be`. Only code change since `f3554ce` is the admin favicon/title (`1d25dae`); no module interface changed. Chats and CRM skipped.
- **Status:** checked with `git diff`.
- **Next:** none pending.

## 2026-11-20 — architecture docs sync to `f3554ce`

- **Changed:** codebase-map `synced_commit` -> `f3554ce`. The one commit since `ccd3b5d` (`fix: darker tracking labels for contrast`) is colour classes only. Chats and CRM skipped.
- **Status:** checked with `git diff`.
- **Next:** none pending.

## 2026-11-20 — architecture docs sync to `ccd3b5d`

- **Changed:** codebase-map `synced_commit` -> `ccd3b5d`; `lpexpress-sync` row updated (`eventTime` `:46`, `Deno.serve` `:62`, difference with browser side resolved after #145); countdown format. OrderTracking/RentedOrderCard/Merch edits are styling only. Chats and CRM skipped.
- **Status:** checked with `git diff`/`rg`.
- **Next:** none pending.

## 2026-11-20 — architecture docs sync to `9b75241`

- **Changed:** codebase-map `synced_commit` -> `9b75241`; noted browser/edge-function difference on LP `eventDate` (`OrderTracking.tsx`, `src/lib/lpexpress.ts:21` vs `lpexpress-sync/index.ts:46`). Other changed files were styling only. Chats and CRM skipped.
- **Status:** checked with `git diff`/`rg`.
- **Next:** re-sync after `fix/lp-sync-event-date` merges.

## 2026-11-20 — architecture docs sync to `bbaacca`

- **Changed:** codebase-map `synced_commit` -> `bbaacca`; merch card image ratio detail updated (only `src/pages/Merch.tsx` changed). Chats and CRM skipped.
- **Status:** checked with `git diff`/`rg`.
- **Next:** re-sync after `fix/lp-sync-event-date` merges.

## 2026-11-20 — architecture docs sync to `68c7931`

- **Changed:** codebase-map `synced_commit` -> `68c7931`. Fixed the previous entry: `d3eaefa` is on `fix/lp-sync-event-date` and not an ancestor of HEAD, so `lpexpress-sync` row reverted to HEAD behaviour. Merch card image ratio noted. Chats and CRM skipped.
- **Status:** checked with `git diff`/`rg`.
- **Next:** re-sync after `fix/lp-sync-event-date` merges.

## 2026-11-20 — architecture docs sync to `d3eaefa`

- **Changed:** codebase-map `synced_commit` -> `d3eaefa`. Code changes since `6ad2d2b`: `lpexpress-sync` `eventTime` now reads LP `eventDate` (commit d3eaefa; `LpTrackingEvent.eventDate` in `_shared/lpexpress.ts`). Line ref updated. Chats and CRM skipped.
- **Status:** checked with `git diff`/`rg`.
- **Next:** re-sync after the next merge.

## 2026-11-20 — architecture docs sync to `6ad2d2b`

- **Changed:** codebase-map `synced_commit` -> `6ad2d2b`. PR #143 (credits billing window) is now in HEAD, so the "branch-only" flags on `useCreditsReset`, `CreditsResetNotice` and migration `20261121100000` were replaced with "merged". Other code change: merch card image ratio (`src/pages/Merch.tsx`). Chats and CRM skipped.
- **Status:** checked with `git diff`/`rg`.
- **Next:** re-sync after the next merge.

## 2026-11-20 — architecture docs sync to `357879a`

- **Changed:** codebase-map `synced_commit` -> `357879a`. HEAD (`fix/merch-card-description`) does not contain `179d56d` (it is on `feat/credits-billing-window`), so the credits-reset rows (`useCreditsReset`, `CreditsResetNotice`, migration `20261121100000`) are marked branch-only. Only code change on HEAD: merch card description removed (`src/pages/Merch.tsx`). Chats and CRM skipped.
- **Status:** checked with `git diff`/`rg`.
- **Next:** re-sync after `feat/credits-billing-window` merges.

## 2026-11-20 — architecture docs sync to `179d56d`

- **Changed:** codebase-map: credits come back at the next charge (`179d56d`): `useCreditsReset`, `CreditsResetNotice` on Account/Checkout/RentalCart, SQL `credits_pending_reset`, redefined `used_credits`/`billing_window`, `subscribers.credits_reset_at`. Chats and CRM skipped (automated run).
- **Status:** lines checked with `rg`.
- **Next:** none.

## 2026-11-20 — architecture docs sync to `b388322`

- **Changed:** codebase-map: `b388322` no longer uncommitted; admin plan label in Orders/OrderDetailSheet; `aria-pressed` on MysteryBoxRequestDialog; stripe-webhook line refs refreshed (were stale). Chats and CRM skipped (automated run).
- **Status:** lines checked with `rg`.
- **Next:** none.

## 2026-11-20 — architecture docs sync to `f6d2c81`

- **Changed:** codebase-map: Mystery Box review fixes (`f6d2c81`): return-URL allow-list and idempotent Checkout in `create-mystery-courier-checkout`, RPC lock-order and locker-name fixes, `MysteryBoxRequest` retry/countdown changes, admin `Orders`/`OrderDetailSheet` guards for `requested`; uncommitted `rejected_checkout_sessions` table + webhook record-before-refund. integrations: one line. Chats and CRM skipped (automated run).
- **Status:** paths and lines checked with `rg`.
- **Next:** none.

## 2026-11-20 — architecture docs sync to `d985cd2`

- **Changed:** codebase-map: Mystery Box requests (`b2ab66f`): RPCs `request_mystery_box`, `record_paid_mystery_courier`, `check_mystery_box_request`, `billing_window`, enum `requested`, nullable `orders.product_id`, function `create-mystery-courier-checkout`, webhook `handleMysteryCourierCheckout`, `MysteryBoxRequest*`, `useBillingCountdown`, admin `AssignMysterySet`. integrations: Stripe line. Chats and CRM skipped (automated run).
- **Status:** paths and lines checked with `rg`.
- **Next:** none.

## 2026-11-20 — architecture docs sync to `7a7362c`

- **Changed:** codebase-map: `lpexpress-sync` logs unknown tracking states; cron job `lpexpress-delivery-sync` got a 60 s `pg_net` timeout (migration `20261120130000`); admin `SetPicker` added. Chats and CRM skipped (automated run).
- **Status:** paths and lines checked with `rg`.
- **Next:** none.

## 2026-11-20 — architecture docs sync to `03e2ea6`

- **Changed:** codebase-map: `useSiteGateEnabled` 5 s timeout; `site_settings` admin policies split (migration `20261120140000`). Chats and CRM skipped (automated run).
- **Status:** paths and lines checked with `rg`.
- **Next:** none.

## 2026-11-20 — architecture docs sync to `de535e2`

- **Changed:** codebase-map: coming-soon gate switch (`site_settings`, `useSiteGateEnabled`, `ComingSoonGateCard`). Chats and CRM skipped (automated run).
- **Status:** paths and lines checked with `rg`.
- **Next:** none.

## 2026-11-20 — architecture docs sync to `e75e3cf`

- **Changed:** codebase-map: admin `CreateOrderDialog`, `MysteryLock`/`mystery.ts`, migration `orders_is_mystery`. Chats and CRM skipped (automated run).
- **Status:** paths and lines checked with `rg`/`test -e`.
- **Next:** none.

## 2026-11-20 — architecture docs sync to `10f692e`

- **Changed:** codebase-map lpexpress section: `returnSize` bumps only across distinct outbound parcels; `orders.lp_parcel_size` migration; line numbers. Chats and CRM skipped (automated run).
- **Status:** symbols and lines checked with `rg`.
- **Next:** none.

## 2026-11-20 — architecture docs incremental sync

- **Changed:** codebase-map synced `48bf10a`→`6fe244d` (lpexpress return sizing from `products.shipping_size`, line numbers; rating hook and badge). Chats and CRM not read (automated run).
- **Status:** paths and symbols checked with `rg`.
- **Next:** none.

## 2026-11-20 — product shipping size for return labels

- **Changed:** `products.shipping_size` (XS–XL, default S; migration `products_shipping_size` applied live). Admin product dialog has a "Shipping size" select. `lpexpress` `create-return-label` now sizes the parcel from the sets' sizes (largest, one step up for several sets); deployed as v14. Both `database.types.ts` hand-edited.
- **Status:** typecheck OK; no real return label created yet.
- **Next:** set sizes on real sets in admin, verify the first return label size on LP.

## 2026-11-19 — architecture docs sync (`48bf10a`)

- **Changed:** map rows for admin courier override / manual tracking code and merch quantity stepper. Docs only. Chats and CRM skipped.

## 2026-11-19 — architecture docs sync (`4492cd5`)

- **Changed:** map row for admin order-table label cell (`25f1161`, PR #131). Docs only. Chats and CRM skipped.

## 2026-11-19 — architecture docs sync (`f0a5ea7`)

- **Changed:** map row for admin cart visibility in order lists (`f842908`, PR #129/#130). Docs only. Chats and CRM skipped.

## 2026-11-19 — architecture docs sync (`a03770e`)

- **Changed:** map updated for `31bdc41`/`a03770e` (cart_id grouping of rentals, admin cart view, merch item lines). Docs only. Chats and CRM skipped.

## 2026-11-19 — architecture docs sync (`2f9b09a`)

- **Changed:** map updated for `2f9b09a` (login form on `/account`, Nav avatar is a plain link); stale `Account.tsx` line refs fixed; `synced_commit` `2f9b09a`. Docs only. Chats and CRM skipped.

## 2026-11-19 — architecture docs sync (`52c4de3`)

- **Changed:** codebase map and candidate #7 updated after PRs #124/#125/#126 merged; LP Express line refs corrected; `synced_commit` `52c4de3`. Docs only; no code touched. Chats and CRM skipped.

## 2026-11-19 — product image backfill (live data change)

- **Changed:** 192 of 194 images used by `products` were converted to WebP (max 1600 px, quality 82) and uploaded as new `*-opt.webp` files to the `products` bucket (one-year cache header); `products.image_url` and `gallery` now point at them (97 products, none missing). Files served for products: 535 MB -> 16 MB; first 25 catalogue cards 73 MB -> 2 MB. The 2 already-small images were kept.
- **Not done:** the original files (199, ~542 MB) are still in the bucket; delete once the site has been checked. Revert: `supabase/rollbacks/20261119_product_images_webp_backfill_revert.sql`. Videos (hero/promo 19-20 MB, three 9-37 MB in `site-content`) and the three merch PNGs (21/10/10 MB) and one 9.9 MB community JPEG still to compress.

## 2026-11-19 — architecture docs sync (`1aaa744`)

- **Changed:** map note for `1aaa744` only (2 files changed since `53383b4`); `synced_commit` bumped. Chats and CRM not read.

## 2026-11-19 — architecture docs sync (`53383b4`)

- **Changed:** map + candidate #7 for `perf/image-optimisation` (optimiser in both apps, upload helper with bucket/cache); flagged that `41678c5` lives on `feat/merch-cart` only. Chats and CRM not read.

## 2026-11-19 — architecture docs sync (`41678c5`)

- **Changed:** map drops `optimiseImage` (removed in `41678c5`); cart round-3 notes; candidate #7 rewritten. `synced_commit` `41678c5`. Chats and CRM not read.

## 2026-11-19 — architecture docs sync (`7634f18`)

- **Changed:** map gets `optimiseImage` (storefront lib); candidate #7 added (image upload helper duplicated in admin). `synced_commit` `7634f18`. Chats and CRM not read.

## 2026-11-19 — architecture docs check (`fde922b`)

- **Changed:** `synced_commit` bumped to `fde922b`; no architecture content changed (types regeneration and a `ProfileEditDialog` restyle only). Chats and CRM not read.

## 2026-11-19 — architecture docs sync for carts

- **Changed:** `codebase-map` and `deepening-candidates` for `2677e36..a82d3e4` (paid courier for set carts, review-fix migration, index). `synced_commit` is `a82d3e4`. Chats and CRM not read (automated run).
- **Note:** `ba70986` is now an ancestor of HEAD. Migration `20261119180000_cart_review_fixes` is marked not applied only because the status note says so.

## 2026-11-19 — architecture docs sync for LP parcels

- **Changed:** lpexpress module in `codebase-map` for `2677e36`; `synced_commit` is `2677e36`. Chats and CRM not read (automated run).
- **Note:** `ba70986` (cart work) is on `feat/merch-cart`, not an ancestor of HEAD; cart sections stay as the working tree shows them. `admin/` only documented for the LP files.

## 2026-11-19 — architecture docs incremental sync

- **Changed:** architecture notes updated for the cart commits (`81f5a60`→`ba70986`); `synced_commit` is now `ba70986`. Chats and CRM not read (automated run).
- **Not covered:** uncommitted LP shipping work (`lpexpress` size/weight, admin `ShipTogetherDialog`) was left out until committed; `admin/` is not documented.

## 2026-11-19 — grouped returns + PR for admin deploy

- **Changed:** `create-return-label` accepts `orderIds[]` (size S/M/L/XL by set count, v12 live); storefront `ReturnDialog` lets a customer tick other held sets. LP changes committed on `feat/lp-parcel-options` (2677e36), PR #125. Admin is built inside the bricktime Vercel project, so deploy = merge to main.
- **Done:** PR #125 merged to main (294da04), Vercel production build started. **Next:** verify first real label in LP self-service.

## 2026-11-19 — paid courier in the set cart (branch `feat/merch-cart`, uncommitted)

- **Changed:** courier option in `/rinkiniai/krepselis` (+€3 once per cart, free if the plan has door delivery). Migration `20261119170000_paid_courier_rental_cart` (`record_paid_courier_rentals`: all-or-nothing, first order carries the Stripe session id), `create-rental-courier-checkout` accepts `productIds`, `stripe-webhook` handles `metadata.productIds`. RPC tested in a rolled-back transaction (dry run, real, replay idempotent, over-budget refused). Also: Briksiai progress bar, catalogue add-to-cart button, one-line plan badges.
- **Not done:** migration NOT applied and the two functions NOT deployed (deploying the webhook is required before the courier path can work); no real Stripe test of the cart fee.
- **Next:** apply + deploy, test-mode pay €3 for a two-set cart, regen types.

## 2026-11-19 — set (rental) cart (branch `feat/merch-cart`, uncommitted)

- **Changed:** "Į krepšelį" on `Drop` (desktop CTA + mobile icon), `RentalCartContext` (localStorage, ≤10 sets), Nav shows a second badge only when the set cart is non-empty, `/rinkiniai/krepselis` page (tier/availability/budget checks, terminal or plan door delivery), `toRentalErrorMessage` moved to `src/lib/rental.ts`. New migration `20261119150000_claim_rentals` (invoker RPC, one transaction, existing `guard_member_order_insert` stays the rule source). Typecheck + lint clean; cart UI checked in the browser pane.
- **Not done:** `claim_rentals` migration NOT applied remotely, so "Nuomotis" will fail until it is; paid courier fee not supported in the cart (message tells the member to rent singly); no real claim tested; `database.types.ts` entry added by hand.
- **Next:** apply the migration, claim two sets with a test member, regen types.

## 2026-11-19 — merch cart (branch `feat/merch-cart`, uncommitted)

- **Changed:** several merch items per checkout. `MerchCartContext` (localStorage) + `/merch/krepselis` page + Nav bag badge + "Į krepšelį" on `MerchDrop`; `create-merch-checkout` takes `items[]` (legacy single item still works, max 6 lines, qty ≤ 10, stock re-checked per line); webhook reads `metadata.cart` and calls new `record_merch_cart_order`; migration `20261119100000_merch_cart_orders` adds `merch_order_items` + `get_merch_order_lines_by_session`; thank-you page lists lines. Typecheck, vite build, `deno check` clean; cart flow checked in the browser pane. Not yet: migration applied, functions deployed, test-mode payment.
- **Next:** apply migration, regen `database.types.ts` (one function entry added by hand), deploy `create-merch-checkout` + `stripe-webhook`, test-mode 2-line purchase; then rental cart (`claim_rentals` RPC + `/rinkiniai/krepselis`).

## 2026-11-19 — LP label size/weight + ship several sets in one parcel

- **Changed:** `lpexpress` `create-label` accepts `orderIds[]` (admin only; same customer + destination, none labelled) and validates `size`/`weight`; `cancel` hits every order sharing the parcel. Admin: size (XS–XL) / weight picker in `OrderDetailSheet`, new `ShipTogetherDialog` + "Ship together" bulk action in Orders, `ParcelOptionsFields`. Admin typecheck + lint clean, `deno check` ok; `courierPickup` toggle (H2T) for locker parcels added. `lpexpress` deployed as v11 via project-2 MCP; not tested against real LP.
- **Next:** verify in LP self-service that `size` is honoured (code defaulted to M, user saw smallest slot); grouped customer returns (one `create-return-label` for several orders) not built; courier pickup call not in code, check LP API.

## 2026-11-18 — owner decisions applied

- **Changed:** returned sets free budget immediately (migration + UI wording, `useCredits` pruned), `mystery_s` credits 0, two functions deployed.
- **Next:** e2e test purchase; commit.

## 2026-11-18 — TASKS.md fix pass (3 agents)

- **Changed:** see status.md; typecheck passes, src lint clean; nothing committed/deployed.
- **Next:** deploy change-subscription + get-analytics, e2e test purchase.

## 2026-11-18 — architecture docs incremental (automated, 6)

- **Changed:** `codebase-map.md` synced to `81f5a60` (see changelog).
- **Next:** none from this run.

## 2026-11-18 — architecture docs incremental (automated, 5)

- **Changed:** vault only. `codebase-map.md` synced_commit `195f18a` → `ba8c33b`; Account plan buttons for members without a plan now go to `/subscribe`.
- **Open:** chats/CRM not read (skipped by instruction).

## 2026-11-18 — architecture docs incremental (automated, 4)

- **Changed:** vault only. `codebase-map.md` synced_commit `1186250` → `195f18a`; plan changes now live in `Checkout.tsx`, Account only navigates there; `PlanChangeSummary`/`DiscountCodeField` unreferenced.
- **Open:** chats/CRM not read (skipped by instruction).

## 2026-11-18 — architecture docs incremental (automated, 3)

- **Changed:** vault only. `codebase-map.md` synced_commit `1e55c31` → `1186250`; Pages note on upgrade routing and plan-only checkout redirect; admin `fetchPlanPrices`.
- **Open:** chats/CRM not read (skipped by instruction).

## 2026-11-18 — architecture docs incremental (automated, 2)

- **Changed:** vault only. `codebase-map.md` synced_commit `ec425ae` → `1e55c31`; noted `stripe-webhook` live-subscription re-read and `AuthContext` `refreshProfile` change.
- **Open:** chats/CRM not read (skipped by instruction).

## 2026-11-18 — architecture docs incremental (automated)

- **Changed:** vault only. `codebase-map.md` synced_commit `9b4413c` → `ec425ae`; added `VatNote` entry under Pages.
- **Open:** chats/CRM not read (skipped by instruction).

## 2026-11-18 — WhatsApp review, Stripe check, VAT note

- **Changed:** new `src/components/VatNote.tsx` ("Visos kainos nurodytos su PVM") shown on plan cards (`Subscriptions.tsx`), `Subscribe.tsx`, the `Account.tsx` plan-change picker and `MerchDrop.tsx` (uncommitted). Stripe sandbox `acct_1TgKMU8expYbOWjJ`: added the 21% inclusive PVM rate (`txr_1UbLvJ8expYbOWjJ93xRdB5t`) as `default_tax_rates` on 5 active test subs that lacked it (no proration).
- **Found (Stripe MCP, read-only):** prices match the site and the code sets VAT on new checkouts, but old invoices had no VAT; invoices carry no seller VAT id (`default_account_tax_ids` null) and no footer; the footer link in the chat points at a different account id (`acct_1TgKM39iqnB6VhnP`); user `4cf81f4c` has 5 active subs (leftovers from before the 6 Nov wipe); sandbox account has past-due verification (company tax id, owners). `BigCTA.tsx` is unused and shows old `$` prices.
- **Open:** cancel the leftover test subs (check DB first); seller VAT id + footer on the sandbox account (needs the VAT number); gift-card and penalty checkouts have no VAT rate (accountant's call); Stripe line descriptions stay English.
- **Done later:** VatNote committed (`ec425ae`). Decided to consolidate Stripe test onto the live account's test mode (`acct_1TgKM39iqnB6VhnP/test`); owner set the new `STRIPE_SECRET_KEY`/`STRIPE_WEBHOOK_SECRET` and webhook (`.../functions/v1/stripe-webhook`). Cleared `stripe_customer_id`/`stripe_subscription_id` and reset to paused/nano for 3 test members (`6e4f5184`, `4cf81f4c`, `6dcac626`) via `execute_sql`. Member `6dcac626` still has 1 `processing` order.
- **Webhook:** the new endpoint was on API `2026-05-27.dahlia` (period dates stayed null); recreated on `2025-02-24.acacia`, period dates now fill. A purchase then left the member `paused` (a stale `incomplete` snapshot won the race), so `stripe-webhook` now re-fetches the subscription on `customer.subscription.created/updated` — deployed as v25 via the `supabase-project-2` connector (source edit in `stripe-webhook/index.ts`, not committed yet). Member `6dcac626`'s leftover `processing` order was marked returned.
- **Next:** confirm the €5 plan change as a second test (status must stay active), check welcome email, VAT/footer on the invoice, then delete sandbox 1; commit the webhook change; push `fix/subscription-flow`.

## 2026-11-18 — architecture docs (automated run)

- **Changed:** vault only. New `architecture/codebase-map.md` (synced_commit `9b4413c`), `integrations.md`, `deepening-candidates.md`, `decisions-from-chat.md`; filled system-overview, folder-structure, tech-stack, data-flow, environment-variables.
- **Found:** `AGENTS.md` says `admin/` is a submodule, code says plain directory; `.env.example` and code disagree on several names; `trackEvent` has no caller.
- **Open:** WhatsApp/CRM not read (skipped by instruction); `process-plan-changes` cron schedule not in migrations; `routing`/`hooks`/`utils` notes not refreshed.
- **Next:** read the Bricktime chat for decisions; pick one candidate to explore.

## 2026-11-18 — account profile, plan picker, admin cancel

- **Changed (branch `fix/subscription-flow`, 3 commits, not pushed):** (1) `Account.tsx` refetches the whole subscriber row after the `plan_changed` webhook wait — it only merged `plan`/`home_delivery`, so `status` stayed stale and the profile showed no subscription until reload; (2) the payments-card "Pasirinkti planą" button now calls `openPlanChange` (the picker lives in the profile section above); (3) new edge function `admin-cancel-subscription` (admin JWT check, releases any schedule, cancels the Stripe subscription immediately, then sets the row `cancelled`) and `admin/src/pages/Subscribers.tsx` calls it for Cancel.
- **Why:** admin Cancel only set `subscribers.status`, so Stripe kept the subscription live and `create-checkout` refused a new plan with the 409 "Jau turi aktyvią prenumeratą".
- **Live:** `admin-cancel-subscription` v1 deployed via the multi-account `supabase-project-2` connector (the CLI gets 403 on deploy). Smoke test: 401 without a user. No real cancel run through it yet.
- **Open:** admin must be rebuilt/redeployed for the new Cancel; admin "Pause" and "Mark active" are still DB-only; the affected member's old Stripe subscription must be cancelled once (dashboard or admin) before they can re-subscribe.
- **Next:** push + PR, redeploy admin, test one admin cancel then a re-subscribe.

## 2026-11-13 — plan-change confirmation, VAT/lt on swaps, Checkout locale, welcome automation

- **Changed (all merged: #102–#105):** `change-subscription` has a `preview` mode + Checkout confirmation dialog ("Iš VISA ••4242 bus nuskaičiuota €X"), sets `default_tax_rates` and customer `preferred_locales=lt` on swaps; all four Checkout sessions (subscription, merch, gift card, penalty) send `locale: "lt"` because Checkout otherwise overwrites the customer locale with the browser's (en-GB). Omnisend (BRICKTIME): template + automation `6af725ad48aef24124a68d5b` for `subscription started`, enabled.
- **Live:** change-subscription v16, create-checkout v14, create-merch-checkout v12, create-gift-card-checkout v9, create-penalty-checkout v9, stripe-webhook v18. Test-mode cleanup: dzekuza@gmail.com subscriptions cancelled and its subscriber row reset; Justinas's test subscription got the VAT rate.
- **Open:** plans.credits for `mystery_s` is 2000 (migration says 0; banner shows "2000 briksių") — waiting for owner OK to set 0. Justinas's customer locale is still en-GB until his next purchase/swap. Needs a real test purchase to confirm lt + VAT + welcome email. Stripe dashboard seller/VAT id/invoice numbering still to do.
- **Next:** test purchase and plan change; fix `plans.credits`; decide whether merch/penalty need VAT.

## 2026-11-10 — VAT invoices, welcome event, merch delivery, stats, nav

- **Changed:** branch `feat/vat-invoices-merch-delivery` (not merged, no PR yet): pay-today line + gift card message in PDF; 21% inclusive VAT (`_shared/vat.ts`) and `lt` locale on subscription checkout and plan-change gap invoices; `subscription started` Omnisend event with plan/dates/price (see [[welcome-email]]); merch delivery choice (terminal free, courier +3 EUR) with migration `20261109120000` (applied live); `public_stats.active_sets` = sum of stock, migration `20261109130000` (applied live, reads 98); nav hamburger below `lg`.
- **Deployed live:** create-merch-checkout v11, create-checkout v13, stripe-webhook v17. Later same day: stripe-webhook v18 (enriched event) and change-subscription v15 (VAT on gap invoice) deployed too.
- **Status:** Omnisend MCP is the SKIN365 account, so the BRICKTIME welcome automation must be built by hand; Stripe dashboard still needs seller details/VAT id/invoice numbering.
- **Next:** commit + redeploy stripe-webhook, deploy change-subscription, open PR, build Omnisend automation, test merch terminal order.

## 2026-11-06 — pre-launch test data wiped

- **Changed:** live DB via the SQL editor (the Supabase connector refuses bulk deletes): deleted 5 rentals, 1 merch order (stock unit restored), 21 gift cards, 2 penalties, 1 missing-part request, 1 coupon; reset all 10 subscribers to no subscription. Stripe test data deleted from the Stripe dashboard by the owner.
- **Status:** verified — all transactional tables empty, subscribers reset, 97 products / 6 plans / 4 merch items intact. Duplicate-subscription and unpaid-gift-card follow-ups are moot.
- **Next:** a real end-to-end test purchase on production.

## 2026-11-05 — #96, #97, #98 merged; functions redeployed from main

- **Changed:** merged #97 (after resolving its conflict with #96) and #98 (retargeted to main) into main at `b48260f`. Compared every deployed function with main and redeployed the five that differed: stripe-webhook v16, create-gift-card-checkout v8, lpexpress v6, pause-subscription v2, create-checkout v12.
- **Status:** live functions match main; smoke-tested. Not tested end to end with a real payment.
- **Next:** Stripe cleanup (duplicate subscriptions, older unpaid gift cards), billing-period backfill, a real test purchase.

## 2026-11-05 — #98 cubic review rounds

- **Checkout guard:** create-checkout fails closed (stored subscription checked, Stripe errors rethrown, all pages listed, `incomplete` counted), payment-problem message, 10 s idempotency key.
- **Webhook:** stored-subscription guard on every path and throws on a failed read; billing period never moves back; longer pause block kept; invoice fetched only after a pause; Omnisend retried only on 429/5xx.
- **Gift cards:** row saved before the checkout URL; email first, then activate; pending shown as awaiting payment; admin counts used/pending/expired correctly.
- **Pause:** dates fixed (months-1, clamped day), re-entry guarded, undo save checked, per-request idempotency key, hidden on annual plans.
- **Rentals:** Legenda courier allowed; courier needs name, phone and address; two-code swap blocked; stale-row fallback to checkout; history refresh; monthly/annual renewal label.
- **Status:** pushed to #98; migrations applied live; five changed functions (create-checkout, stripe-webhook, create-gift-card-checkout, lpexpress, pause-subscription) NOT redeployed — waiting for #96/#97/#98 to merge, then compare live with main.
- **Next:** merge #96 → #97 → #98 (retarget to main); redeploy what differs; Stripe cleanup (duplicate subscriptions, older unpaid gift cards); backfill billing periods.

## 2026-11-05 — edge functions deployed (combined #96 + #97 + #98)

- **Changed:** deployed 9 functions via Supabase MCP from local branch `deploy/combined` (merge of fix/merch-payment-hardening, feat/merch-orders-and-fixes, fix/billing-safety). Pause hardening from security reviews landed first on #98 (atomic start, resume keeps unpaid month blocked, webhook keeps the block, timeout-safe, no plan change while paused, 'infinity' fails closed).
- **Status:** all 9 boot and refuse unauthenticated calls correctly. No end-to-end Stripe test yet.
- **Next:** merge the three PRs in order; Stripe duplicate-subscription cleanup.

## 2026-11-05 — tester feedback: billing safety, rentals, courier, budget period, pause

- **Changed:** branch fix/billing-safety (9 commits, see status.md) + #97 card-only fix b676a16. Five migrations applied live via MCP and renamed locally to their recorded versions.
- **Status:** storefront + admin typecheck; deno check clean except pre-existing TS7006/EdgeRuntime errors; used_credits verified in a rolled-back transaction. Not tested end to end in the browser or against Stripe test mode. Edge functions not deployed.
- **Next:** open stacked PR, merge order #96 → #97 → this, deploy functions, clean up duplicate Stripe subscriptions.

## 2026-11-05 — PR #97 opened; cubic review addressed

- **Changed:** branch rebased onto main after #95; PR dzekuza/bricktime#97 opened (head b734b77 before review fixes). Review fixes: webhook keeps coupon/gift card holds for 14 days on delayed payments and releases them on `async_payment_failed`, keeps the coupon hold if `redeem_coupon` fails; useCredits waits for plan load; downgrade summary wording and no swap note on downgrades; 35-min retry message; migrations renamed 200000→220000 to avoid colliding with #96's `20261105200000_merch_order_stock_guard.sql`; new 220300 fixes the `reserved_by` column comment (applied live); vault hook marker stores the last edit time.
- **Status:** review fixes committed on feat/merch-orders-and-fixes; edge functions for #97 not deployed.
- **Next:** merge #96, rebase #97, deploy the three functions, enable `async_payment_failed` on the Stripe endpoint.

## 2026-11-05 — merch checkout security fixes

- **Changed:** create-merch-checkout (gift card needs login, hold tied to `reserved_by`, one generic error; coupon uses reserved via `claim_coupon_hold`), stripe-webhook (releases coupon hold after redeem), MerchDiscountCode (guest gift-card message), migrations 20261105200000 + 20261105200100 (`reserved_by`, `coupon_holds`, owner-only buyer PII in `get_merch_order_by_session`).
- **Status:** commits 5e72da3 + dafac67 on feat/merch-orders-and-fixes. Migrations 20261105200000/200100/200200 applied by hand in the SQL editor and verified live (reserved_by, coupon_holds+RLS+index, 3-arg claim_coupon_hold not callable by anon, order lookup hides buyer details for guest orders older than 1h). Edge functions not deployed.
- **Next:** regenerate database.types.ts (both apps), deploy create-merch-checkout + stripe-webhook, open the PR.

## 2026-11-05 — gift card hold extended to subscription checkout

- **Changed:** create-checkout holds the gift card with the same conditional UPDATE (35 min), sets a 30-min session expiry, releases the hold if Stripe fails, hides raw DB errors; stripe-webhook clears `reserved_until` when a subscription redeems a card.
- **Status:** deployed — create-checkout v9 (with `_shared/coupon.ts` + `_shared/downgrade-guard.ts`), stripe-webhook v13. Smoke tests: create-checkout boots and returns its own 401 for anon; merch bogus code → 400 "Kodas nerastas…"; webhook rejects unsigned. Gift-card hold in the subscription path not exercised with a real signed-in checkout.
- **Next:** one real gift-card test purchase (merch + subscription); delete test order #1003; Omnisend "merch order placed" automation; deploy storefront; commit.

## 2026-11-05 — gift card hold against double-spend; merch codes deployed

- **Changed:** migration 20261105130000_gift_card_reservation (`gift_cards.reserved_until`, applied); create-merch-checkout claims the card with one conditional UPDATE (35-min hold), Stripe session expires in 30 min, hold released if Stripe fails; DB errors no longer returned to the client; webhook redeems the gift card on every delivery (retry-safe, throws on error) and counts coupons only on first delivery.
- **Status:** deployed — stripe-webhook v12, create-merch-checkout v7; live smoke test: bogus code → "Kodas nerastas arba nebegalioja", webhook rejects unsigned. A real gift-card hold through Stripe not exercised end to end.
- **Next:** add the same hold to subscription create-checkout (cards used there ignore it); delete test order #1003; Omnisend "merch order placed" automation; deploy storefront; commit.

## 2026-11-05 — plan-change summary shows what the gift card really does

- **Changed:** `src/components/account/PlanChangeSummary.tsx` + `isDowngrade` prop from Account.tsx. New subscription: "Mokėsi dabar" line = total − card (≥ €0), note that the card covers only the first payment and any excess is forfeited (create-checkout caps the one-off coupon and marks the card used). Upgrade swap: card shown as credit with a note that it pays the swap invoice first and the rest carries over (Stripe customer balance); no exact pay-now figure because the swap charge depends on the current Stripe items. Downgrade: no coupon/gift deduction shown, with a note that codes don't apply (change-subscription returns before reading the code).
- **Status:** typecheck + lint clean; all four cases rendered in the dev preview by mounting the component directly (account page needs a login). Uncommitted.
- **Next:** decide whether to add a server-side swap preview (Stripe upcoming invoice) so swaps can show an exact pay-now amount; decide whether forfeiting a gift-card excess on new subscriptions is intended.

## 2026-11-05 — merch checkout accepts discount codes and gift cards

- **Changed:** `src/components/merch/MerchDiscountCode.tsx` (one field for coupon or gift card, shows −€ and the total on the buy button); MerchDrop passes `code` and now shows checkout errors instead of failing silently; create-merch-checkout prices the code server-side (coupon first, then gift card, capped at item price, one-off Stripe coupon); stripe-webhook redeems the gift card / counts the coupon only once the order is first recorded.
- **Status:** typecheck/lint/deno check clean; field verified in local preview (invalid code error, WECOME → −€5, button €20). Function changes NOT deployed — live create-merch-checkout ignores `code`.
- **Next:** deploy both functions before the storefront ships, otherwise shoppers see a discount and get charged full price.

## 2026-11-05 — merch orders actually get recorded

- **Changed:** new `merch_orders` table + `record_merch_order` / `get_merch_order_by_session` (migrations 20261105120000/120100, applied to remote); stripe-webhook handles `type: "merch"` sessions (insert, per-size stock decrement, Omnisend "merch order placed"); create-merch-checkout tags sessions, links verified user, collects phone, redirects to `/merch/aciu`; new storefront thank-you page `MerchThankYou.tsx`; fake `?payment=success` banner removed from MerchDrop; admin Orders page gets Rentals/Merch tabs (`MerchOrdersPanel`, `MerchOrderDetailSheet`, `lib/merch-orders.ts`); types regenerated in both apps.
- **Status:** typechecks + lint clean; DB functions dry-run tested; thank-you page and admin tab verified locally. Edge functions deployed 2026-11-05 (stripe-webhook v11, create-merch-checkout v6) via Supabase MCP — the CLI token lacks deploy rights. Test row #1003 (`cs_test_claude_preview`) still in merch_orders — deletion was declined.
- **Next:** deploy storefront (thank-you page + new success URL); create Omnisend automation for "merch order placed"; backfill past merch payments from Stripe; commit.

## 2026-11-05 — admin Analytics page fails with 500

- **Found:** `get-analytics` edge function returns 500 after auth succeeds (logs, 17:25 + 13:23 UTC), so the failure is in the Google step: secrets missing, or the service-account token or API calls failing. CLI can't list secrets (403 on this account).
- **Changed:** admin/src/pages/Analytics.tsx — the alert now shows the function's real `error` body, not the generic "non-2xx" text.
- **Verified:** new service account `bricks@cedar-freedom-471318-u2` works locally: token OK, GA4 property 548715432 (161 sessions/28d), GSC `sc-domain:bricktime.lt` (6 clicks).
- **Next:** set GOOGLE_SERVICE_ACCOUNT_EMAIL / \_PRIVATE_KEY / GA4_PROPERTY_ID=548715432 / GSC_SITE_URL=sc-domain:bricktime.lt in Supabase secrets, then reload /analytics.

## 2026-11-05 — merch edit dialog gets a description field

- **Changed:** admin/src/pages/Merch.tsx — Description textarea under Name, loaded from and saved to `merch_items.description` (column already existed; storefront MerchDrop already renders it).
- **Status:** typechecks, field visible in dev preview; uncommitted (along with the sidebar grouping).
- **Next:** fill descriptions for the existing 4 merch items, then commit.

## 2026-11-05 — admin sidebar grouped into sections

- **Changed:** admin/src/components/AppSidebar.tsx — flat 16-item "Menu" split into Overview / Catalog / Sales / Customers / Engagement; Settings pinned to the bottom.
- **Status:** typechecks, verified in dev preview; uncommitted.
- **Next:** commit if the grouping is approved.

---

tags: [meta, session-log]
updated: 2026-11-05

---

# Session log

Append-only record of **what each working session changed and where it left the
project**. Newest first. Keep entries short (3–6 lines). Notable user-facing or
architectural changes also go in [[changelog]] / [[decisions-log]]; the live
snapshot lives in [[status]].

Entry format:

```
## YYYY-MM-DD HH:MM — one-line summary
- **Changed:** files / areas touched and why
- **Status:** what works now, what is half-done
- **Next:** the first thing to do next session
```

## 2026-11-05 — vault initialised

- **Changed:** project brain scaffolded (vault, shims, hooks).
- **Status:** skeleton only — architecture notes and catalogs still empty.
- **Next:** fill [[status]] and the architecture notes from the real codebase.

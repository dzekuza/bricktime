---
tags: [architecture, codebase-map]
updated: 2026-12-02
synced_commit: 21981aa
---

# Storefront pages

### Storefront pages — `src/pages/`

Purpose: one default-exported React component per route; each page fetches its own Supabase data and calls edge functions. Domain terms: **drop** (a product detail page `/drop/:id`, "drop" = a set), **archive** (the catalog), **brick budget** (credits), **terminal** vs **courier** delivery, **check-in** and **points** (community gamification).

Interface: a route path in `src/App.tsx:59-82`. Pages take no props and read everything from URL params, contexts ([[storefront-shared]]) and Supabase. Invariants: copy is Lithuanian; the whole tree sits inside `ComingSoonGate`; `/checkout` and `/account` expect a signed-in member and redirect or prompt otherwise (TODO: verify per page).

Depends on: [[storefront-shared]], [[billing-edge]] and [[fulfilment-edge]] (via `supabase.functions.invoke`), [[database-module]], external: Stripe (redirect), Supabase.
Used by: `src/App.tsx` only.

<!-- auto:start module=storefront-pages -->
| Function / export | File:line | Signature (one line) | Does | Called from |
|---|---|---|---|---|
| `Home` (route `/`) | `src/pages/Home.tsx:18` | `() => JSX` | Landing: Seo, Nav, Hero, Marquee, NextDrop, FeaturedProducts, HowItWorks, Subscriptions, FAQ, Footer, FloatingVideoWidget (lazy parts under Suspense) | route |
| `Archive` (`/archive`) | `src/pages/Archive.tsx:32` | `() => JSX` | Catalog with filters, sort, tier gating; since `6b8bd04` restores scroll, filters and load-more count on Back via `sessionStorage` `scroll-state:/rinkiniai` (see [[codebase-map]]) | route |
| `Drop` (`/drop/:id`) | `src/pages/Drop.tsx:155` | `() => JSX` | Product detail, availability, reviews, related carousel (`RelatedCarousel:80`) | route |
| `Subscribe` (`/subscribe`) | `src/pages/Subscribe.tsx:27` | `() => JSX` | Plan choice for new members; invokes `create-checkout`, `verify-gift-card` | route |
| `Checkout` (`/checkout`) | `src/pages/Checkout.tsx:148` | `() => JSX` (2145 lines) | Rental claim (client insert into `orders` when no fee is due; when `isCourierFeeDue`, i.e. courier picked and not in plan, redirects to `create-rental-courier-checkout` and on return `?courier_paid=true&session_id=` shows the order via `usePaidCourierReturn`; `toRentalErrorMessage`, line 132, maps rule errors to Lithuanian copy), plan swap via `change-subscription`, gift card purchase, billing portal, terminal picking | route |
| `Account` (`/account`) | `src/pages/Account.tsx:244` | `() => JSX` (1816 lines) | Subscription state, rentals, return, pause, cancel, penalties, payment history, profile, achievements (`AchievementsSection:121`) | route |
| `ResetPassword` (`/nustatyti-slaptazodi`) | `src/pages/ResetPassword.tsx:10` | `() => JSX` | Password reset | route |
| `Community` (`/community`) | `src/pages/Community.tsx:1380` | `() => JSX` (1460 lines) | Feed, compose, likes (`toggle_like`, `toggle_like_anon`), challenges, leaderboard; internal `FeedCard:122`, `ComposeBox:467`, `FeedPanel:716`, `ChallengesPanel:1007`, `LeaderboardPanel:1129`, `LeaderboardPodium:1277`, `computeOwnProgress:964` | route |
| `UserProfile` (`/profile/:userId`) | `src/pages/UserProfile.tsx:51` | `() => JSX` | Public profile from `user_profile_view` | route |
| `MerchPage` (`/merch`) | `src/pages/Merch.tsx:183` | `() => JSX` | Merch listing | route |
| `MerchDrop` (`/merch/:slug`) | `src/pages/MerchDrop.tsx:31` | `() => JSX` | Merch detail, size, delivery, code; invokes `create-merch-checkout` | route |
| `MerchThankYou` (`/merch/aciu`) | `src/pages/MerchThankYou.tsx:39` | `() => JSX` | Order confirmation via `rpc get_merch_order_by_session` | route |
| `GiftCards` (`/gift-cards`) | `src/pages/GiftCards.tsx:99` | `() => JSX` | Gift card purchase page | route |
| `FAQPage`, `PausePage`, `ShippingPage`, `ReturnsPage` (`/duk`, `/praleisti-pristabdyti`, `/pristatymas`, `/grazinimai`) | `src/pages/HelpPages.tsx:144,189,230,280` | `() => JSX` | Help content (FAQ from `faq_items`) | route |
| `About`, `Contacts`, `PrivacyPolicy`, `StoreRules`, `NotFound` (`/apie`, `/kontaktai`, `/privatumo-politika`, `/parduotuves-taisykles`, `*`) | `src/pages/About.tsx:35`, `Contacts.tsx:36`, `PrivacyPolicy.tsx:14`, `StoreRules.tsx:14`, `NotFound.tsx:7` | `() => JSX` | Static and legal pages (legal text from `legal_pages` via `useLegalPage`) | route |
| `Shelf` (`/lentyna`, lazy via `React.lazy` in `src/App.tsx`, `noindex`) | `src/pages/Shelf.tsx:15` | `() => JSX` | Member's returned sets on a 3D bookcase built from LEGO-style bricks (planks, studs, posts): login prompt when signed out, `ShelfSummary` counts, `ShelfStage` canvas; slots = `max(catalogSize ?? 0, sets, 6)`; waits (blank, no summary) until auth, catalog size and returned sets are all known | route; link from `Account` when a rental is `returned` |
| `ComingSoon` | `src/pages/ComingSoon.tsx:62` | `({onUnlock}) => JSX` | Pre-launch gate page with waitlist | `ComingSoonGate` |
<!-- auto:end -->

### Shelf (`/lentyna`) — `src/pages/Shelf.tsx`, `src/components/shelf/`, `src/lib/shelf/`

Purpose: show every set a member has returned as a box standing on a three.js bookcase with a hanging info tag; empty slots equal the number of sets the member can rent. Domain terms: **shelf** (lentyna), **slot**, **tag**, **returned set**.
Interface: `Shelf` is a route; `ShelfStage({ sets, totalSlots })` owns the WebGL canvas and maps page scroll to camera height (`SCROLL_PER_ROW = 300` px per row, `STICKY_TOP = 96`); `createShelfScene(...)` (`src/lib/shelf/create-shelf-scene.ts:89`) returns a `ShelfScene` (`setProgress`, disposal). Invariants: tag textures are canvas-drawn so brand fonts must load first (`fontsReady`, 2500 ms cap); `prefers-reduced-motion` is read in the scene; a set returned twice appears twice (one per order).
Depends on: [[storefront-shared]] (`useAuth`, `useSubscriberPlan`, `Nav`, `Footer`, `Seo`), `src/lib/release.ts` (`isProductReleased`), [[database-module]] (`orders`, `products` reads), external: Supabase (select only), `three`.
Used by: route `/lentyna`; `src/pages/Account.tsx` links to it.

<!-- auto:start module=shelf -->
| Function / export | File:line | Signature (one line) | Does | Called from |
|---|---|---|---|---|
| `useReturnedSets` | `src/hooks/useReturnedSets.ts:20` | `(userId?: string) => { sets: ShelfSet[]; loading; error }` | Reads `orders` (`subscriber_id`, `status = returned`, `product_id` not null) then `products` (`slug,title,image_url,bricks,min_age,value`) and joins client-side; result is keyed by user id so another member's sets never show while loading; `value` is `number \| null` (unknown is not free) | `Shelf` |
| `useCatalogSize` | `src/hooks/useCatalogSize.ts:13` | `() => number \| null` | Looks up the member's plan in `subscribers`, then counts `products` that are released (`isProductReleased`) and whose `allowed_tiers` include the plan; `null` while unknown, `0` on error (logged) | `Shelf` |
| `ShelfStage` | `src/components/shelf/ShelfStage.tsx:38` | `({ sets, totalSlots, onWideChange?, notice? }) => JSX` | Pinned canvas (`role=region`), scroll-to-camera with track height re-sized on window resize, focus card, loading/failed states, reports via `onWideChange` whether the 3D side screen is shown (stage aspect ≥ `SCREEN_MIN_ASPECT` 1.35) and renders `notice` only then, sr-only link list to every set (each link shown over the stage while focused) | `Shelf` |
| `ShelfSummary` | `src/components/shelf/ShelfSummary.tsx:18` | `({ setCount, totalSlots, pieceCount }) => JSX` | Counts panel and link onward; `Shelf` hides it on wide stages where the 3D screen shows the same counts, and puts it above the stage on phones | `Shelf` |
| `createShelfScene` | `src/lib/shelf/create-shelf-scene.ts:100` | `(opts: ShelfSceneOptions) => ShelfScene` | WebGL renderer, camera, row virtualisation, box loading; calls `options.onLayout(wide, cols)` when the side screen or column count (3 wide / 2 narrow, `NARROW_STAGE_WIDTH` 640) changes; builds and updates the side screen | `ShelfStage` |
| `loadBoxSpec` | `src/lib/shelf/box-spec.ts:93` | `(set: ShelfSet) => Promise<BoxSpec>` | Looks the set's image URL up in `/shelf/boxes/manifest.json` (hand-made front/left/top webp per set), else builds a cutout from the product image | `create-shelf-scene.ts` |
| `loadCutout` | `src/lib/shelf/cutout.ts:139` | `(url: string) => Promise<Cutout>` | Image to cutout canvas | `box-spec.ts` |
| `buildFrame`, `buildRow`, `createBox` | `src/lib/shelf/build-frame.ts:19`, `build-row.ts:156`, `build-box.ts:60` | geometry builders | Case frame, one row of bays with tags, one box mesh | `create-shelf-scene.ts` |
| `createResources`, `disposeRow` | `src/lib/shelf/resources.ts:67,160` | shared materials; free GPU memory of a row | | `create-shelf-scene.ts`, `build-row.ts` |
| layout constants and `slotPlacement`, `focusFor`, `visibleRows`, `rowCountFor` | `src/lib/shelf/layout.ts` | pure geometry (3 columns per row wide, 2 narrow; stud pitch 0.75 unit); also `colsFor` | Maps slot index to row/column/plank and scroll progress to camera focus | scene builders |
| tag drawing: `readPalette`, `drawFilledTag`, `drawEmptyTag`, `drawGhost`, `drawSoftShadow`, `SHELF_FONTS` | `src/lib/shelf/textures.ts:15,136,217,240,266,39` | canvas textures | Brand palette read from CSS, tag cards | scene builders |
| `buildScreen`, `screenCenterX` | `src/lib/shelf/build-screen.ts:24,19` | `(res, info) => ScreenHandle`; `(cols) => number` | Side screen beside the case showing the counts (`drawScreen`, `textures.ts:289`); handle has `update`/`dispose` | `create-shelf-scene.ts` |
| `plankGeometry`, `plateGeometry`, `postGeometry`, `legGeometry`, `screenFrameGeometry` | `src/lib/shelf/brick-geometry.ts:81,85,90,103,111` | geometry factories | LEGO-style planks, plates, posts, legs and screen frame with studs | `build-frame.ts`, `build-row.ts`, `build-screen.ts` |
<!-- auto:end -->

Counts: 1 route, 2 hooks, 2 components, 12 files in `src/lib/shelf/`; 13 box texture sets in `public/shelf/boxes/` (manifest keyed by the product image's full Supabase Storage URL).

Counts: 22 routed page components (HelpPages exports 4) plus 1 gate page; about 12 internal sub-components in Community and Account.

Hot spots (hand-written): `Account.tsx` (57 commits touching in the last 90 days), `Checkout.tsx` (34), `Drop.tsx` (28), `Community.tsx` (16). Each is a large single file with 28 to 36 `useState` calls and direct Supabase and edge-function calls; see [[deepening-candidates]].

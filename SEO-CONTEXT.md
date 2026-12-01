# SEO context: Brick Time (bricktime.lt)
Last verified: 2026-12-01 by seo-growth-agent (live site, repo origin/main d75ec5f, OpenSEO project b62153bf). Unknowns are marked `TODO(Rysard)`; nothing here is guessed.

## Business
- Domain: https://www.bricktime.lt (apex bricktime.lt 308 to www). Platform: Vite + React 19 client-rendered SPA on Vercel, Supabase backend, with a postbuild prerender (`scripts/postbuild-seo.mjs`) that writes per-route head tags, a `<noscript>` fallback, `sitemap.xml` and `404.html`. Repo: `/Users/rysardgvozdovic/Desktop/projects/bricks`, origin `github.com/dzekuza/bricktime`. Language and market: Lithuanian, Lithuania only.
- Launch: a pre-launch "coming soon" gate (`ComingSoonGate`, Supabase `site_settings.coming_soon_gate` + `store_open_at`) covers every route until the open time; public launch is 2026-12-01 (countdown on the live site, Facebook page "Startuojame gruodžio 1 d.").
- What is sold: a LEGO® set rental subscription. Live plans on /prenumerata (2026-12-01, prices incl. VAT, monthly; annual billing -15%):
  - Mystery Box Mėgėjams €19.99 (up to 800 pieces, set chosen automatically)
  - Mėgėjas €24.99 (up to 800 pieces, 100 Briksių kreditų)
  - Mystery Box Kūrėjams €29.99 (up to 2 000 pieces)
  - Kūrėjas €34.99 (up to 2 000 pieces, 200 kreditų, marked "Populiariausias")
  - Meistras €49.99 (up to 4 400 pieces, 300 kreditų, early access)
  - Legenda €79.99 (up to 12 000 pieces, card and comparison table agree since 2026-12-01; 400 kreditų, courier delivery)
  - Also sells merch (/merch) and gift cards (/dovanu-kuponas).
  - The old "Nano to Mega" tier names in older briefs are out of date (`public/llms.txt` uses the current names and, since 2026-12-01, excludes Mystery Box plans from the Briksiai budget).
- Audience and buyer questions: TODO(Rysard). From the site: adult fans (Icons, Technic, Botanicals sets marked 18+) and families with kids. Buyer questions on /duk (FAQPage schema).
- Seasonality: Christmas (gift cards, "lego advento kalendorius" 720/mo). TODO(Rysard): launch promos and campaign calendar.

## Money pages
| URL | Type | Primary keyword | Notes |
|---|---|---|---|
| / | home | lego prenumerata (10/mo), brand | GSC: all clicks so far, branded |
| /prenumerata | pricing | lego rinkinių nuoma / prenumerata kaina | no Offer schema |
| /rinkiniai | catalog | lego nuoma (no measured volume) | 25 of ~127 sets linked, the rest behind "Rodyti daugiau" |
| /rinkinys/<slug> | product (127 in sitemap) | set name + number, e.g. "lego bugatti" 210/mo | ~500-word unique LT copy in the DOM; meta description = the product's `subtitle` (currently the theme name), else its `description` |
| /dovanu-kuponas | gift card | lego dovana | Christmas |
| (missing) theme pages | category | lego technic 3 600, lego gėlės 3 600, lego botanicals 1 300, lego minecraft 1 600, lego friends 1 600, lego suaugusiems 720 | DataForSEO via OpenSEO, LT, 2026-12-01 |

## Competitors
| Domain | Why they win | Overlap |
|---|---|---|
| No direct LEGO rental service found in LT SERPs (2026-12-01) | n/a | n/a |
| topocentras.lt, varle.lt, zaisluplaneta.lt, brickland.lt, cyborgshop.lt | retail category pages for LEGO themes | theme and set queries |
| kaina24.lt, kainos.lt, kainoteka.lt, kainosgidas.lt | price comparison, rank #1 for "lego technic" | theme queries |
| build.sortabrick.com | free in-office LEGO building in Vilnius | "build LEGO without buying" intent |
| prenumerata.lt, presa.lt | LEGO magazine subscriptions | "lego prenumerata" SERP |

## Brand voice
- Informal "tu", playful, short sentences, building-themed (e.g. "Baigei konstruoti? Laikas kitam rinkiniui."). Use LEGO® with ®, theme trademarks as on the site (Technic™). TODO(Rysard): banned words and a style guide.
- Lithuanian: keep diacritics in copy; slugs without diacritics. Use inflected forms ("LEGO rinkinių nuoma", "išsinuomoti LEGO").

## Approved claims and sources
- Plans, prices, piece limits, credits and delivery type: the live /prenumerata page (above). Delivery: parcel lockers (paštomatas) and courier; nationwide in Lithuania (homepage meta).
- "Pirmoji Lietuvoje LEGO® rinkinių prenumerata" appears on the live site and Facebook. Approved for SEO copy (Rysard, 2026-12-01).
- Set page ratings are real member ratings (Rysard, 2026-12-01): AggregateRating schema may use them, with the same values shown on the page.
- Never claim: official LEGO partnership or endorsement, review counts or ratings unless shown on the page, set availability guarantees.

## Access map
- GSC: sc-domain:bricktime.lt (connected in OpenSEO). Launch 2026-12-01: Rysard submitted sitemap.xml and requested indexing for /, /prenumerata, /rinkiniai and top product pages; re-inspect around 2026-12-08.
- GA4: properties/548715432 "Bricktime", stream G-6K6MD798Q7 (connected). GTM GTM-K85CBBBC. Since commit c96413d (2026-11-30) GA, GTM and Omnisend load only after cookie consent.
- OpenSEO project: b62153bf-ac38-4332-bafe-cf011bb7b3bc ("Bricks", LT 2440, lt). seo-audits client slug: `bricktime`. DataForSEO via OpenSEO: yes.
- Merchant Center: no feed (Rysard, 2026-12-01). The GA4 "Organic Shopping" sessions are not from a Bricktime feed; treat that channel label as misattributed. Bing Webmaster: TODO(Rysard): import from GSC (kanban task, due 2026-12-05). Hosting logs: Vercel (runtime logs only).

## Rules and decisions
- URLs: Lithuanian paths; legacy English paths 301 in `vercel.json` (/archive to /rinkiniai, /drop/:id to /rinkinys/:id, etc.). Set URLs are `/rinkinys/<slug>`.
- Head tags: change both `src/components/Seo.tsx` usage in `src/pages/*` and `scripts/postbuild-seo.mjs`; they must stay in sync.
- Unreleased sets (future `release_date`) are excluded from sitemap and prerender.
- Catalog filters are client state, not indexable URLs. Keep it that way unless a theme page with search demand is built on purpose.
- AI bots: robots.txt allows all except /admin; `llms.txt` exists (low priority).
- Trackers (2026-12-01): OpenSEO rank tracker b677d355 (14 keywords, weekly, mobile, LT) and AI-visibility tracker 14bed4f9 (8 LT prompts, ChatGPT/Gemini/AI Overviews/Perplexity, monthly). OpenSEO brand name is "Brick Time".

# AGENTS.md

BRICKTIME storefront (`vite-app`) — customer-facing landing page + LEGO-rental subscription flow.
React 19 · Vite 7 · TS · Tailwind v4 (`@tailwindcss/vite`, no config file) · shadcn `radix-nova` · GSAP.

## Commands (pnpm)

```bash
pnpm dev          # dev server
pnpm build        # tsc -b && vite build
pnpm typecheck    # tsc --noEmit
pnpm lint         # eslint .
pnpm format       # prettier --write
```

## Layout

- `src/` — this app. `pages/`, `components/` (+ `components/ui/` shadcn), `lib/`, `hooks/`, `data/`, `contexts/`. Alias `@/` → `src/`.
- `supabase/functions/` — **Deno edge functions** (Stripe checkout, gift cards, penalties, billing portal, LP Express shipping). `supabase/migrations/` — SQL.
- `admin/` — **git submodule** (`bricktime-admin`), a separate app. Don't edit it from here unless asked.
- Ignore siblings `next-app/`, `explainer-video/`, `bricktime/` unless asked.

## Service model

LEGO rental subscription. On the regular plans (`nano`, `mini`, `standard`, `mega`) users get a monthly
**Briksiai** (points) budget, claim catalog sets (`/rinkiniai`; `/archive` redirects there) whose Briksiai value fits
the budget, hold several at once (Σ value ≤ budget), and **return** them to free up budget. Products are plan-gated.
The Mystery Box plans (`mystery_s`, `mystery_m`) have no Briksiai budget (0 credits) and no catalog choice: the
member requests a box and admin assigns the set.
Plans (DB enum `plan_tier` → display name, monthly price per live `/prenumerata` on 2026-12-01; annual billing is
15% off): `mystery_s` Mystery Box
Mėgėjams €19.99 · `nano` Mėgėjas €24.99 · `mystery_m` Mystery Box Kūrėjams €29.99 · `mini` Kūrėjas €34.99 ·
`standard` Meistras €49.99 · `mega` Legenda €79.99 (door delivery included). `pro` is a leftover enum value with no
plan row. The plan cards on `/prenumerata` read the name from `plans.name` in the DB; `src/lib/subscription-branding.ts` holds the same names for tier labels elsewhere (badges, profiles) — change both together, and don't call plans "Nano → Mega" in copy.
Copy is **Lithuanian** — match tone, don't translate to English.

## Data & backend

- Supabase for auth/DB/payments — client in `src/lib/supabase.ts`, generated types in `src/lib/database.types.ts`.
- Payments/shipping run through the edge functions above (Stripe + LP Express/Unisend). Secrets via `Deno.env` — never hardcode.
- Some landing content is still static (`src/data/`, inline arrays).

## Design system

Bold brutalist "brick" look, light-mode only. Tokens/classes in `src/index.css`: brand colors
(`ink #001B21`, `brand-*`, `cream`), fonts (`font-display` Bricolage 800 / `font-sans` Space Grotesk /
`font-mono` JetBrains), component classes `brick-card`, `brick-card-hover`, `brick-hover-sm`, `label-mono`,
`heading-display`, `text-d-*` scale, `studs-*`. Never hardcode colors/radii/fonts. GSAP owns inline
`boxShadow`/animated `transform` — use the `brick-*` hover classes for lift, not className shadows.

## SEO

- Live domain: `bricktime.lt` (LT market, Lithuanian copy).
- OpenSEO project: `Bricks` — id `b62153bf-ac38-4332-bafe-cf011bb7b3bc` (https://app.openseo.so/p/b62153bf-ac38-4332-bafe-cf011bb7b3bc).
- seo.gvozdovic.com client slug: `bricktime` (plan, kanban, audits, blog posts).
- SEO work goes through the `seo-growth-agent`; it reads `SEO-CONTEXT.md` in this folder first.
- Vite SPA: check rendered HTML, meta tags and the sitemap in the live build, not just the source.

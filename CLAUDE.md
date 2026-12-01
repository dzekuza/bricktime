# CLAUDE.md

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
- `admin/` — a separate app (own `.claude/`) tracked as a plain directory in this repo, **not** a git submodule — commits touching it land directly in this repo's history. Don't edit it from here unless asked. Also ignore siblings `next-app/`, `explainer-video/`, `bricktime/`.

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
- New files in `supabase/migrations/` sync to the linked remote project automatically — don't assume `supabase db push` is needed; verify with `supabase db push --dry-run` (expect "up to date").
- `database.types.ts` is duplicated in `admin/src/lib/` (separate app, not shared) — regenerate both after any schema change.
- Never add a hand-written export to `database.types.ts` — `supabase gen types` overwrites the file wholesale. Enum aliases go in `src/lib/db-enums.ts` (this cost six separate `PlanTier` hotfixes; see `git log --grep PlanTier`).
- Verify types with `pnpm typecheck` or `tsc -b`, never bare `tsc --noEmit` — the root tsconfig is `"files": []` plus project references, so `--noEmit` alone checks nothing and always exits 0.
- Before naming a new migration file, check `ls supabase/migrations/` for an existing timestamp collision — `db push` applies alphabetically and a collision fails with a `schema_migrations` PK violation, not a clear "file exists" error.
- Payments/shipping run through the edge functions above (Stripe + LP Express/Unisend). Secrets via `Deno.env` — never hardcode.
- Some landing content is still static (`src/data/`, inline arrays).

## Design system

Bold brutalist "brick" look, light-mode only — full token/class/GSAP reference in `.claude/rules/design.md` (auto-loads when editing `src/`). Never hardcode colors/radii/fonts; use the brand tokens and `brick-*` component classes.

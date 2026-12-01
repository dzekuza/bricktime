---
tags: [architecture]
updated: 2026-12-01
---

# Tech Stack

Versions from the root `package.json` at `9b4413c`, except the Admin app section, which comes from `admin/package.json` at `c777608`. Update with a [[changelog]] entry when dependencies change.

## Core
| Package | Version | Why |
|---------|---------|-----|
| react / react-dom | ^19.2.4 | UI |
| vite, @vitejs/plugin-react | ^7.3.1, ^5.2.0 | build and dev server |
| typescript | ~5.9.3 | types |
| react-router-dom | ^7.14.2 | client routing (imported from `react-router-dom`, unlike the Hydrogen rule in the global `CLAUDE.md`) |

## UI
| Package | Version | Why |
|---------|---------|-----|
| tailwindcss, @tailwindcss/vite | ^4.2.1 | styling, no config file |
| radix-ui, shadcn, class-variance-authority, clsx, tailwind-merge, tw-animate-css | see file | shadcn `radix-nova` primitives |
| gsap, @gsap/react | ^3.15.0, ^2.1.2 | animation |
| three, @types/three | ^0.187.0 | 3D bookcase on `/lentyna` (lazy chunk, `src/lib/shelf/`) |
| lucide-react | ^1.14.0 | icons |
| react-helmet-async | ^3.0.0 | SEO tags |
| dompurify | ^3.4.15 | sanitising CMS HTML (`ExpandableHtml`) |
| jspdf | ^4.2.1 | gift card PDF |
| react-grab | ^0.1.32 | TODO: unknown purpose |

## Admin app (`admin/`, own `package.json`)
| Package | Version | Why |
|---------|---------|-----|
| @tiptap/react, @tiptap/pm, @tiptap/starter-kit, @tiptap/extension-image | ^3.35.1 | rich text editor for the article body (`ArticleBodyEditor`); reads and writes the same HTML string |

## Data & backend
| Package | Version | Why |
|---------|---------|-----|
| @supabase/supabase-js | ^2.105.1 | auth, data, function invoke |
| @stripe/stripe-js, @stripe/react-stripe-js | ^10.3.0, ^7.1.0 | on-page Apple Pay / Google Pay button (`WalletCheckout`, Express Checkout Element); the regular Checkout is still a redirect |
| Supabase (Postgres, Auth, Edge Functions, pg_cron, vault) | hosted | backend; functions run on Deno and import `stripe@14.21.0` (API `2024-06-20`) from esm.sh; wallet (`ui_mode: "elements"`) sessions use `stripe@23.2.0` (API `2026-11-18.endive`) via `_shared/stripe-elements.ts` |

## Tooling
| Package | Version | Why |
|---------|---------|-----|
| eslint, typescript-eslint, plugins | ^9.39.4 | lint |
| prettier, prettier-plugin-tailwindcss | ^3.8.1 | format |
| Deno tests | built in | `_shared/plan-change_test.ts`, `plan-schedule_test.ts` |

## Deliberately NOT used
| Package | Why not | Use instead |
|---------|---------|-------------|
| TanStack Query, React Hook Form, Zod | not installed (global defaults, but absent here) | `useState`/hooks and direct `supabase` calls |
| Next.js / server components | project is a Vite SPA | edge functions for server work |

## Related
[[system-overview]] · [[changelog]]

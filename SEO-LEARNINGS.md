# SEO learnings

- 2026-12-04: `vercel.json` rewrites pointed client routes at `/index.html`, which postbuild overwrites with the homepage, so every non-prerendered URL carried the homepage canonical in raw HTML. Use a neutral `spa.html`.
- 2026-12-04: a default `<meta name="description">` in a shell must carry `data-prerender`, or Helmet adds a second one. Found only in the rendered check.
- 2026-12-04: GA4 loads only after consent; it showed 0 purchases on 2026-12-01..03 while the DB held paid invoices. Judge revenue from `subscription_invoices`, not GA4.
- 2026-12-04: build locally with the main checkout's `.env.local` sourced into the shell (`set -a; . path; set +a`) so postbuild can read products; never copy or edit the file.
- 2026-12-04: LEGO theme demand in LT is large but only themes with 5+ released sets get a landing page.

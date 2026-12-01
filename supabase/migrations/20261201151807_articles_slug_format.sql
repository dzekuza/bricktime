-- Article slugs become URL segments and, in scripts/postbuild-seo.mjs, file
-- paths under dist/. Allow only lowercase words joined by single hyphens, the
-- shape public.slugify produces, so a slug like "../x" can never be stored.

-- First rewrite any slug saved before this rule (the trigger kept explicit
-- slugs as typed). The id suffix keeps the result unique.
update public.articles
set slug = coalesce(nullif(public.slugify(slug), ''), 'straipsnis') || '-' || id
where slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$';

alter table public.articles
  add constraint articles_slug_format
  check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$');

-- NOTE: rollback is `alter table public.articles drop constraint articles_slug_format;`
-- (rewritten slugs are not restored).

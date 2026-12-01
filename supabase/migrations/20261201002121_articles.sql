-- Articles (blog) for the storefront: landing section, /straipsniai list and
-- /straipsniai/:slug pages. The slug follows the title (same slugify as sets
-- and merch) so URLs read like /straipsniai/kaip-isirinkti-lego-rinkini.
-- body is HTML; the storefront sanitizes it with DOMPurify before rendering.
create table if not exists public.articles (
  id bigint generated always as identity primary key,
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  body text not null default '',
  cover_image_url text,
  meta_title text,
  meta_description text,
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- A new article gets a slug from its title unless one is given. The title is
-- not watched afterwards: editing it must not break links already shared.
create or replace function public.set_article_slug()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.slug is null or new.slug = '' then
    new.slug := coalesce(nullif(public.slugify(new.title), ''), 'straipsnis');
    if exists (select 1 from public.articles where slug = new.slug and id <> new.id)
       or new.slug = 'straipsnis' then
      new.slug := new.slug || '-' || new.id;
    end if;
  end if;
  if new.status = 'published' and new.published_at is null then
    new.published_at := now();
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists articles_set_slug on public.articles;
create trigger articles_set_slug
  before insert or update on public.articles
  for each row execute function public.set_article_slug();

alter table public.articles enable row level security;

-- Anyone may read published articles whose publish time has passed.
drop policy if exists "Public read published articles" on public.articles;
create policy "Public read published articles" on public.articles
  for select using (status = 'published' and published_at <= now());

drop policy if exists "Admins manage articles" on public.articles;
create policy "Admins manage articles" on public.articles
  for all
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- NOTE: rollback removes public.articles and public.set_article_slug().

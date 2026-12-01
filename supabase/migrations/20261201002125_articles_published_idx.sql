-- Newest-first listing of published articles (landing section, /straipsniai).
create index if not exists articles_published_idx
  on public.articles (published_at desc)
  where status = 'published';

-- NOTE: rollback is `drop index if exists public.articles_published_idx;`

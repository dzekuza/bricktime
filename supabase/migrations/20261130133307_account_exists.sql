-- Lets the password reset form say "no account with this email" instead of
-- pretending a link was sent. Registration already reveals whether an email
-- is taken, so this answers nothing new; it returns only a yes/no.
create or replace function public.account_exists(p_email text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from auth.users where lower(email) = lower(trim(p_email))
  )
$$;

revoke all on function public.account_exists(text) from public;
grant execute on function public.account_exists(text) to anon, authenticated;

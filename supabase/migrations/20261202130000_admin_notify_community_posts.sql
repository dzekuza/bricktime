-- Admin alert for community activity: a member's new post or comment is queued
-- in admin_notifications as kind 'community_post'. The Telegram alert carries a
-- Reply button; the answer is posted back as a comment by the
-- `telegram-webhook` edge function.
--
-- Covered: feed_items of type 'comment' (posts and thread replies) and
-- 'build_photo'. System events (check-ins, likes, achievements) are not alerts.
-- Comments written by an admin account are skipped, so replying from Telegram
-- never alerts the admin about their own reply.
-- A trigger problem never blocks the write it hangs on; it logs a warning.
--
-- Rollback: drop trigger feed_items_notify_admin on public.feed_items;
--           drop function public.notify_admin_community_post();

create or replace function public.notify_admin_community_post()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.type not in ('comment', 'build_photo') then
    return new;
  end if;

  if exists (
    select 1 from auth.users u
    where u.id = new.subscriber_id
      and u.raw_app_meta_data ->> 'role' = 'admin'
  ) then
    return new;
  end if;

  perform public.enqueue_admin_notification(
    'community_post',
    jsonb_build_object(
      'id', new.id,
      'type', new.type,
      'is_reply', new.parent_id is not null,
      'name', (select s.name from public.subscribers s where s.id = new.subscriber_id),
      'body', left(coalesce(new.body, ''), 300)
    ),
    'community_post:' || new.id
  );
  return new;
exception when others then
  raise warning 'notify_admin_community_post failed for %: %', new.id, sqlerrm;
  return new;
end;
$$;

revoke all on function public.notify_admin_community_post() from public, anon, authenticated;

drop trigger if exists feed_items_notify_admin on public.feed_items;
create trigger feed_items_notify_admin
  after insert on public.feed_items
  for each row execute function public.notify_admin_community_post();

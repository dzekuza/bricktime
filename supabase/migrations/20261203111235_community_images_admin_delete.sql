-- Storage: let admins delete files in the community-images bucket.
--
-- The bucket had only a public read and an authenticated upload policy, so a
-- photo stayed reachable at its public URL after its post was deleted. The
-- admin app's Community page now removes a post for good (feed_items delete,
-- already allowed for admins by feed_items_delete) and takes the photo with it.
--
-- Rollback: drop policy "community_images_admin_delete" on storage.objects;

drop policy if exists "community_images_admin_delete" on storage.objects;
create policy "community_images_admin_delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'community-images'
    and ((auth.jwt() -> 'app_metadata') ->> 'role') = 'admin'
  );

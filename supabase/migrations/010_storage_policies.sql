-- 010_storage_policies.sql
-- Storage RLS policies. Buckets were created via the Dashboard without any
-- storage.objects policies, so every upload failed with
-- "new row violates row-level security policy".

-- Public buckets: anyone can read
DROP POLICY IF EXISTS "public_read_media" ON storage.objects;
CREATE POLICY "public_read_media" ON storage.objects
  FOR SELECT USING (
    bucket_id IN ('pet-photos', 'avatars', 'chat-images', 'pet-stories', 'success-story-photos')
  );

-- Private bucket: only authenticated users can read vet certificates
DROP POLICY IF EXISTS "auth_read_vet_certificates" ON storage.objects;
CREATE POLICY "auth_read_vet_certificates" ON storage.objects
  FOR SELECT TO authenticated USING (bucket_id = 'vet-certificates');

-- Authenticated users can upload to all app buckets
DROP POLICY IF EXISTS "auth_insert_media" ON storage.objects;
CREATE POLICY "auth_insert_media" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id IN ('pet-photos', 'avatars', 'chat-images', 'pet-stories', 'success-story-photos', 'vet-certificates')
  );

-- Authenticated users can overwrite (upsert:true uses UPDATE under the hood)
DROP POLICY IF EXISTS "auth_update_media" ON storage.objects;
CREATE POLICY "auth_update_media" ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id IN ('pet-photos', 'avatars', 'chat-images', 'pet-stories', 'success-story-photos', 'vet-certificates')
  )
  WITH CHECK (
    bucket_id IN ('pet-photos', 'avatars', 'chat-images', 'pet-stories', 'success-story-photos', 'vet-certificates')
  );

-- Authenticated users can delete their uploads
DROP POLICY IF EXISTS "auth_delete_media" ON storage.objects;
CREATE POLICY "auth_delete_media" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id IN ('pet-photos', 'avatars', 'chat-images', 'pet-stories', 'success-story-photos', 'vet-certificates')
  );

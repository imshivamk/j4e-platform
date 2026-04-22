-- ========================================
-- FIX: Make avatars bucket public for cross-user visibility
-- ========================================
-- Issue: Profile images upload successfully but are not visible to other users
-- Root Cause: avatars bucket is private with no public read access
-- Solution: Make bucket public and add public SELECT policy

-- Update avatars bucket to be public
UPDATE storage.buckets
SET public = true
WHERE id = 'avatars';

-- Add public read access policy for avatars
-- This allows anyone (authenticated or not) to view profile images
CREATE POLICY "public_read_avatars" ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'avatars');

-- Keep existing policies for upload/update/delete (owner-only)
-- users_upload_own_avatar: Users can only upload their own avatars
-- users_update_own_avatar: Users can only update their own avatars
-- users_delete_own_avatar: Users can only delete their own avatars
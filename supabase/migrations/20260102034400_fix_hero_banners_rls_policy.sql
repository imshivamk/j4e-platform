-- Location: supabase/migrations/20260102034400_fix_hero_banners_rls_policy.sql
-- Schema Analysis: Existing hero_banners table with faulty RLS policy querying auth.users
-- Integration Type: Modificative - Fixing RLS policy to use is_admin() function
-- Dependencies: hero_banners table, is_admin() function from profiles table

-- Drop the problematic RLS policy that queries auth.users
DROP POLICY IF EXISTS "admin_manage_all_banners" ON public.hero_banners;

-- Create corrected admin policy using the existing is_admin() function
-- This function queries public.profiles table instead of auth.users
CREATE POLICY "admin_manage_all_banners"
ON public.hero_banners
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());
-- Fix infinite recursion in profiles RLS
-- The "Providers can read other profiles" policy queries profiles itself, causing recursion.
-- Replace with a direct auth check.

DROP POLICY IF EXISTS "Providers can read other profiles" ON profiles;

CREATE POLICY "Authenticated users can read profiles" ON profiles
  FOR SELECT USING (auth.uid() IS NOT NULL);

-- Remove the now-redundant "Users can read own profile" policy
-- since "Authenticated users can read profiles" already covers it
DROP POLICY IF EXISTS "Users can read own profile" ON profiles;

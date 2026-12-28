-- Read-only preflight. Run only against an explicitly approved hosted project.
-- This queries metadata, not private user rows, and does not change policies.
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies
WHERE schemaname = 'public' AND tablename IN
  ('moods','journal_entries','chat_conversations','referrals','referral_conversions','reading_progress','waitlist')
ORDER BY tablename, policyname;

SELECT n.nspname AS schema_name, c.relname AS table_name, c.relrowsecurity AS rls_enabled, c.relforcerowsecurity AS rls_forced
FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public' AND c.relname IN
  ('moods','journal_entries','chat_conversations','referrals','referral_conversions','reading_progress','waitlist')
ORDER BY c.relname;

SELECT table_name, grantee, privilege_type
FROM information_schema.table_privileges
WHERE table_schema = 'public' AND table_name IN
  ('moods','journal_entries','chat_conversations','referrals','referral_conversions','reading_progress','waitlist')
ORDER BY table_name, grantee, privilege_type;

SELECT table_name, column_name, grantee, privilege_type
FROM information_schema.column_privileges
WHERE table_schema = 'public' AND table_name IN
  ('moods','journal_entries','chat_conversations','referrals','referral_conversions','reading_progress','waitlist')
ORDER BY table_name, column_name, grantee, privilege_type;

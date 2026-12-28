-- REVIEW ONLY. Do not replay scripts 002/003 on a hosted project.
-- Apply only after reviewing the real schema/policy metadata, taking a backup,
-- and receiving explicit approval. This migration preserves all existing rows.
-- If any expected table is absent, the transaction fails without partial changes.
BEGIN;

ALTER TABLE public.moods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referral_conversions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reading_progress ENABLE ROW LEVEL SECURITY;

-- Remove known permissive legacy policies. Restrictive owner boundaries below
-- also prevent unknown permissive policies from granting cross-account access.
DROP POLICY IF EXISTS "Users can insert own moods" ON public.moods;
DROP POLICY IF EXISTS "Users can read own moods" ON public.moods;
DROP POLICY IF EXISTS "Users can manage own moods" ON public.moods;
DROP POLICY IF EXISTS "Private mood entries" ON public.moods;
DROP POLICY IF EXISTS "Users can manage own journal entries" ON public.journal_entries;
DROP POLICY IF EXISTS "Private journal entries" ON public.journal_entries;
DROP POLICY IF EXISTS "Private chat conversations" ON public.chat_conversations;
DROP POLICY IF EXISTS "Anyone can read referrals" ON public.referrals;
DROP POLICY IF EXISTS "Users can create own referral codes" ON public.referrals;
DROP POLICY IF EXISTS "Anyone can create conversions" ON public.referral_conversions;
DROP POLICY IF EXISTS "Anyone can read conversions" ON public.referral_conversions;
DROP POLICY IF EXISTS "Users can manage own reading progress" ON public.reading_progress;

-- Recreate only intended user-facing permissions; no admin/service-role changes.
REVOKE ALL PRIVILEGES ON TABLE public.moods, public.journal_entries, public.chat_conversations,
  public.referrals, public.referral_conversions, public.reading_progress FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.moods, public.journal_entries, public.chat_conversations TO authenticated;
GRANT SELECT ON TABLE public.referrals TO authenticated;

DROP POLICY IF EXISTS "MindCare mood owner" ON public.moods;
DROP POLICY IF EXISTS "MindCare mood boundary" ON public.moods;
CREATE POLICY "MindCare mood owner" ON public.moods FOR ALL TO authenticated
  USING (user_id::text = (SELECT auth.uid())::text)
  WITH CHECK (user_id::text = (SELECT auth.uid())::text);
CREATE POLICY "MindCare mood boundary" ON public.moods AS RESTRICTIVE FOR ALL TO PUBLIC
  USING (user_id::text = (SELECT auth.uid())::text)
  WITH CHECK (user_id::text = (SELECT auth.uid())::text);

DROP POLICY IF EXISTS "MindCare journal owner" ON public.journal_entries;
DROP POLICY IF EXISTS "MindCare journal boundary" ON public.journal_entries;
CREATE POLICY "MindCare journal owner" ON public.journal_entries FOR ALL TO authenticated
  USING (user_id::text = (SELECT auth.uid())::text)
  WITH CHECK (user_id::text = (SELECT auth.uid())::text);
CREATE POLICY "MindCare journal boundary" ON public.journal_entries AS RESTRICTIVE FOR ALL TO PUBLIC
  USING (user_id::text = (SELECT auth.uid())::text)
  WITH CHECK (user_id::text = (SELECT auth.uid())::text);

DROP POLICY IF EXISTS "MindCare chat owner" ON public.chat_conversations;
DROP POLICY IF EXISTS "MindCare chat boundary" ON public.chat_conversations;
CREATE POLICY "MindCare chat owner" ON public.chat_conversations FOR ALL TO authenticated
  USING (user_id::text = (SELECT auth.uid())::text)
  WITH CHECK (user_id::text = (SELECT auth.uid())::text);
CREATE POLICY "MindCare chat boundary" ON public.chat_conversations AS RESTRICTIVE FOR ALL TO PUBLIC
  USING (user_id::text = (SELECT auth.uid())::text)
  WITH CHECK (user_id::text = (SELECT auth.uid())::text);

-- Historical referral codes: owner-only read, no new tracking or code writes.
DROP POLICY IF EXISTS "MindCare referral owner" ON public.referrals;
DROP POLICY IF EXISTS "MindCare referral read boundary" ON public.referrals;
DROP POLICY IF EXISTS "MindCare referral insert disabled" ON public.referrals;
DROP POLICY IF EXISTS "MindCare referral update disabled" ON public.referrals;
DROP POLICY IF EXISTS "MindCare referral delete disabled" ON public.referrals;
CREATE POLICY "MindCare referral owner" ON public.referrals FOR SELECT TO authenticated
  USING (referrer_id::text = (SELECT auth.uid())::text);
CREATE POLICY "MindCare referral read boundary" ON public.referrals AS RESTRICTIVE FOR SELECT TO PUBLIC
  USING (referrer_id::text = (SELECT auth.uid())::text);
CREATE POLICY "MindCare referral insert disabled" ON public.referrals AS RESTRICTIVE FOR INSERT TO PUBLIC
  WITH CHECK (false);
CREATE POLICY "MindCare referral update disabled" ON public.referrals AS RESTRICTIVE FOR UPDATE TO PUBLIC
  USING (false) WITH CHECK (false);
CREATE POLICY "MindCare referral delete disabled" ON public.referrals AS RESTRICTIVE FOR DELETE TO PUBLIC
  USING (false);

-- Retired features: preserve historic data but deny client access even if other
-- permissive policies or grants remain. Service-role/admin access is unaffected.
DROP POLICY IF EXISTS "MindCare legacy conversion access disabled" ON public.referral_conversions;
CREATE POLICY "MindCare legacy conversion access disabled" ON public.referral_conversions AS RESTRICTIVE FOR ALL TO PUBLIC
  USING (false) WITH CHECK (false);
DROP POLICY IF EXISTS "MindCare legacy reading access disabled" ON public.reading_progress;
CREATE POLICY "MindCare legacy reading access disabled" ON public.reading_progress AS RESTRICTIVE FOR ALL TO PUBLIC
  USING (false) WITH CHECK (false);

COMMIT;

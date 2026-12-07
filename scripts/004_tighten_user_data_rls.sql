-- Owner-only access for per-user tables. Replaces the open policies from 002 and 003.
-- Server routes that use the service role are unaffected by RLS.

DROP POLICY IF EXISTS "Users can insert own moods" ON moods;
DROP POLICY IF EXISTS "Users can read own moods" ON moods;
CREATE POLICY "Users can insert own moods"
  ON moods FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid())::text = user_id);
CREATE POLICY "Users can read own moods"
  ON moods FOR SELECT TO authenticated
  USING ((SELECT auth.uid())::text = user_id);

DROP POLICY IF EXISTS "Users can manage own reading progress" ON reading_progress;
CREATE POLICY "Users can manage own reading progress"
  ON reading_progress FOR ALL TO authenticated
  USING ((SELECT auth.uid())::text = user_id)
  WITH CHECK ((SELECT auth.uid())::text = user_id);

DROP POLICY IF EXISTS "Anyone can read referrals" ON referrals;
DROP POLICY IF EXISTS "Users can create own referral codes" ON referrals;
CREATE POLICY "Users can read own referrals"
  ON referrals FOR SELECT TO authenticated
  USING ((SELECT auth.uid())::text = referrer_id);
CREATE POLICY "Users can create own referral codes"
  ON referrals FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid())::text = referrer_id);

DROP POLICY IF EXISTS "Anyone can create conversions" ON referral_conversions;
DROP POLICY IF EXISTS "Anyone can read conversions" ON referral_conversions;

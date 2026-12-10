-- Private data policies for mood check-ins and journal entries.
-- Safe to run more than once in Supabase SQL Editor.

CREATE TABLE IF NOT EXISTS public.moods (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL,
  mood_value integer NOT NULL CHECK (mood_value BETWEEN 1 AND 5),
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.journal_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL,
  title text NOT NULL,
  content text NOT NULL,
  mood_tag text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS moods_user_created_idx ON public.moods (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS journal_entries_user_created_idx ON public.journal_entries (user_id, created_at DESC);

ALTER TABLE public.moods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journal_entries ENABLE ROW LEVEL SECURITY;

-- Remove legacy policies that allowed every user to read/write all rows.
DROP POLICY IF EXISTS "Users can insert own moods" ON public.moods;
DROP POLICY IF EXISTS "Users can read own moods" ON public.moods;
DROP POLICY IF EXISTS "Users can manage own moods" ON public.moods;
DROP POLICY IF EXISTS "Users can manage own journal entries" ON public.journal_entries;
DROP POLICY IF EXISTS "Private mood entries" ON public.moods;
DROP POLICY IF EXISTS "Private journal entries" ON public.journal_entries;

CREATE POLICY "Private mood entries"
  ON public.moods FOR ALL TO authenticated
  USING (user_id::text = auth.uid()::text)
  WITH CHECK (user_id::text = auth.uid()::text);

CREATE POLICY "Private journal entries"
  ON public.journal_entries FOR ALL TO authenticated
  USING (user_id::text = auth.uid()::text)
  WITH CHECK (user_id::text = auth.uid()::text);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.moods TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.journal_entries TO authenticated;

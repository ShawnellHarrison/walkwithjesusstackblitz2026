/*
  # Prayer Backend v2 — New tables, functions, and indexes

  Creates:
  - private_prayers
  - prayer_reactions (unique I-Prayed)
  - prayer_encouragements
  - prayer_reports
  - prayer_listens (rebuilt)
  - increment_prayed_count() function
  - handle_new_user() trigger (updated)
  - Performance indexes
*/

-- ============================================================
-- Drop old prayer_listens and prayer_responses (replaced)
-- ============================================================
DROP TABLE IF EXISTS prayer_listens CASCADE;
DROP TABLE IF EXISTS prayer_responses CASCADE;

-- ============================================================
-- PRIVATE PRAYERS
-- ============================================================
CREATE TABLE IF NOT EXISTS private_prayers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL DEFAULT '',
  body text NOT NULL DEFAULT '',
  audio_url text,
  mood text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE private_prayers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owner selects private prayers"
  ON private_prayers FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Owner inserts private prayers"
  ON private_prayers FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Owner updates private prayers"
  ON private_prayers FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Owner deletes private prayers"
  ON private_prayers FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- ============================================================
-- PRAYER REACTIONS (unique I-Prayed per user per prayer)
-- ============================================================
CREATE TABLE IF NOT EXISTS prayer_reactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  prayer_id uuid REFERENCES shared_prayers(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(prayer_id, user_id)
);

ALTER TABLE prayer_reactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Auth users read prayer reactions"
  ON prayer_reactions FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Auth users create prayer reactions"
  ON prayer_reactions FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users delete own prayer reactions"
  ON prayer_reactions FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- ============================================================
-- PRAYER ENCOURAGEMENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS prayer_encouragements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  prayer_id uuid REFERENCES shared_prayers(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  message text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE prayer_encouragements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Auth users read encouragements"
  ON prayer_encouragements FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Auth users create encouragements"
  ON prayer_encouragements FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users delete own encouragements"
  ON prayer_encouragements FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- ============================================================
-- PRAYER REPORTS
-- ============================================================
CREATE TABLE IF NOT EXISTS prayer_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  prayer_id uuid REFERENCES shared_prayers(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  reason text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE prayer_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Auth users create prayer reports"
  ON prayer_reports FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users read own prayer reports"
  ON prayer_reports FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- ============================================================
-- PRAYER LISTENS (rebuilt clean)
-- ============================================================
CREATE TABLE IF NOT EXISTS prayer_listens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  prayer_id uuid REFERENCES shared_prayers(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE prayer_listens ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Auth users create listen records"
  ON prayer_listens FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users read own listen history"
  ON prayer_listens FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_shared_prayers_created_at_v2 ON shared_prayers(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_shared_prayers_category_v2 ON shared_prayers(category);
CREATE INDEX IF NOT EXISTS idx_shared_prayers_status_v2 ON shared_prayers(status);
CREATE INDEX IF NOT EXISTS idx_prayer_reactions_prayer_id ON prayer_reactions(prayer_id);
CREATE INDEX IF NOT EXISTS idx_prayer_encouragements_prayer_id ON prayer_encouragements(prayer_id);
CREATE INDEX IF NOT EXISTS idx_prayer_reports_prayer_id ON prayer_reports(prayer_id);
CREATE INDEX IF NOT EXISTS idx_prayer_listens_prayer_id ON prayer_listens(prayer_id);
CREATE INDEX IF NOT EXISTS idx_private_prayers_user_id ON private_prayers(user_id);
CREATE INDEX IF NOT EXISTS idx_private_prayers_created_at ON private_prayers(created_at DESC);

-- ============================================================
-- FUNCTION: handle_new_user (auto-create profile)
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, display_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(
      NEW.raw_user_meta_data->>'display_name',
      split_part(NEW.email, '@', 1)
    ),
    'user'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- FUNCTION: increment_prayed_count
-- Atomically inserts reaction and increments counter.
-- Returns updated prayed_count. Idempotent.
-- ============================================================
CREATE OR REPLACE FUNCTION public.increment_prayed_count(
  p_prayer_id uuid,
  p_user_id uuid
)
RETURNS integer AS $$
DECLARE
  v_count integer;
  v_inserted boolean := false;
BEGIN
  INSERT INTO prayer_reactions (prayer_id, user_id)
  VALUES (p_prayer_id, p_user_id)
  ON CONFLICT (prayer_id, user_id) DO NOTHING;

  GET DIAGNOSTICS v_inserted = ROW_COUNT;

  IF v_inserted THEN
    UPDATE shared_prayers
    SET prayed_count = prayed_count + 1,
        updated_at = now()
    WHERE id = p_prayer_id;
  END IF;

  SELECT prayed_count INTO v_count
  FROM shared_prayers
  WHERE id = p_prayer_id;

  RETURN COALESCE(v_count, 0);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

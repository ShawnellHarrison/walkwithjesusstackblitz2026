/*
  # Move With Grace - Complete Database Schema

  ## Overview
  Full schema for the Move With Grace spiritual wellness + fitness platform.

  ## Tables Created
  1. `profiles` - User profiles linked to auth.users
  2. `activity_logs` - Movement/fitness activity tracking
  3. `reflection_entries` - Spiritual journal and mood reflections
  4. `prayer_entries` - Private prayer logs
  5. `shared_prayers` - Community prayer wall entries
  6. `prayer_responses` - Encouragement responses to shared prayers
  7. `prayer_listens` - Tracks who listened to audio prayers
  8. `subscriptions` - Stripe subscription management

  ## Security
  - RLS enabled on all tables
  - Users can only read/write their own private data
  - Authenticated users can read shared prayers and community data
  - Separate policies per operation (no FOR ALL)
*/

-- ============================================================
-- PROFILES
-- ============================================================
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text,
  display_name text,
  avatar_url text,
  bio text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- ============================================================
-- ACTIVITY LOGS
-- ============================================================
CREATE TABLE IF NOT EXISTS activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  activity_type text NOT NULL DEFAULT 'walking',
  steps integer DEFAULT 0,
  minutes integer DEFAULT 0,
  miles numeric(6,2) DEFAULT 0,
  calories integer DEFAULT 0,
  heart_rate integer,
  mood text,
  note text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own activity logs"
  ON activity_logs FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own activity logs"
  ON activity_logs FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own activity logs"
  ON activity_logs FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own activity logs"
  ON activity_logs FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- ============================================================
-- REFLECTION ENTRIES
-- ============================================================
CREATE TABLE IF NOT EXISTS reflection_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  mood text,
  reflection text,
  scripture text,
  gratitude text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE reflection_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own reflections"
  ON reflection_entries FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own reflections"
  ON reflection_entries FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own reflections"
  ON reflection_entries FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own reflections"
  ON reflection_entries FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- ============================================================
-- PRAYER ENTRIES (private)
-- ============================================================
CREATE TABLE IF NOT EXISTS prayer_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL DEFAULT '',
  body text,
  audio_url text,
  is_private boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE prayer_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own prayer entries"
  ON prayer_entries FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own prayer entries"
  ON prayer_entries FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own prayer entries"
  ON prayer_entries FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own prayer entries"
  ON prayer_entries FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- ============================================================
-- SHARED PRAYERS (prayer wall)
-- ============================================================
CREATE TABLE IF NOT EXISTS shared_prayers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL DEFAULT '',
  body text,
  audio_url text,
  category text DEFAULT 'other',
  is_anonymous boolean DEFAULT false,
  prayed_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE shared_prayers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view shared prayers"
  ON shared_prayers FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert own shared prayers"
  ON shared_prayers FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own shared prayers"
  ON shared_prayers FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own shared prayers"
  ON shared_prayers FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- ============================================================
-- PRAYER RESPONSES (encouragements)
-- ============================================================
CREATE TABLE IF NOT EXISTS prayer_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shared_prayer_id uuid REFERENCES shared_prayers(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  message text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE prayer_responses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view prayer responses"
  ON prayer_responses FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert prayer responses"
  ON prayer_responses FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own prayer responses"
  ON prayer_responses FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- ============================================================
-- PRAYER LISTENS
-- ============================================================
CREATE TABLE IF NOT EXISTS prayer_listens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shared_prayer_id uuid REFERENCES shared_prayers(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(shared_prayer_id, user_id)
);

ALTER TABLE prayer_listens ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view prayer listens"
  ON prayer_listens FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert prayer listens"
  ON prayer_listens FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- ============================================================
-- SUBSCRIPTIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  stripe_customer_id text,
  stripe_subscription_id text,
  status text DEFAULT 'inactive',
  price_id text,
  current_period_end timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own subscription"
  ON subscriptions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own subscription"
  ON subscriptions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own subscription"
  ON subscriptions FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ============================================================
-- INDEXES for performance
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_activity_logs_user_id ON activity_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at ON activity_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reflection_entries_user_id ON reflection_entries(user_id);
CREATE INDEX IF NOT EXISTS idx_prayer_entries_user_id ON prayer_entries(user_id);
CREATE INDEX IF NOT EXISTS idx_shared_prayers_created_at ON shared_prayers(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_shared_prayers_category ON shared_prayers(category);
CREATE INDEX IF NOT EXISTS idx_prayer_responses_shared_prayer_id ON prayer_responses(shared_prayer_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON subscriptions(user_id);

-- ============================================================
-- TRIGGER: auto-create profile on signup
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, display_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1))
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
-- FUNCTION: increment prayed count
-- ============================================================
CREATE OR REPLACE FUNCTION increment_prayed_count(prayer_id uuid)
RETURNS void AS $$
BEGIN
  UPDATE shared_prayers SET prayed_count = prayed_count + 1 WHERE id = prayer_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

/*
  # Prayer Backend v2 — Column additions to existing tables

  Adds missing columns to existing tables before policies reference them.
  Also adds role column to profiles.
*/

-- Add role to profiles if missing
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'role'
  ) THEN
    ALTER TABLE profiles ADD COLUMN role text NOT NULL DEFAULT 'user';
  END IF;
END $$;

-- Add status to shared_prayers if missing
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'shared_prayers' AND column_name = 'status'
  ) THEN
    ALTER TABLE shared_prayers ADD COLUMN status text NOT NULL DEFAULT 'active';
  END IF;
END $$;

-- Add updated_at to shared_prayers if missing
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'shared_prayers' AND column_name = 'updated_at'
  ) THEN
    ALTER TABLE shared_prayers ADD COLUMN updated_at timestamptz DEFAULT now();
  END IF;
END $$;

-- Backfill status for existing rows
UPDATE shared_prayers SET status = 'active' WHERE status IS NULL OR status = '';

-- Drop old shared_prayers policies to replace cleanly
DROP POLICY IF EXISTS "Authenticated users can view shared prayers" ON shared_prayers;
DROP POLICY IF EXISTS "Users can insert own shared prayers" ON shared_prayers;
DROP POLICY IF EXISTS "Users can update own shared prayers" ON shared_prayers;
DROP POLICY IF EXISTS "Users can delete own shared prayers" ON shared_prayers;

-- New shared_prayers policies
CREATE POLICY "Auth users read active shared prayers"
  ON shared_prayers FOR SELECT TO authenticated
  USING (status = 'active' OR auth.uid() = user_id);

CREATE POLICY "Auth users create shared prayers"
  ON shared_prayers FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Owners update shared prayers"
  ON shared_prayers FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Owners delete shared prayers"
  ON shared_prayers FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

/*
  # Prayer Audio Storage — RLS Policies

  Allows authenticated users to:
  - Upload audio to prayer-audio bucket
  - Read/download any audio in the bucket
  - Delete only their own uploaded audio files
*/

-- Allow authenticated users to upload audio
CREATE POLICY "Auth users upload prayer audio"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'prayer-audio' AND auth.uid() IS NOT NULL);

-- Allow authenticated users to read any audio
CREATE POLICY "Auth users read prayer audio"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'prayer-audio');

-- Allow users to delete only their own audio
CREATE POLICY "Users delete own prayer audio"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'prayer-audio'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

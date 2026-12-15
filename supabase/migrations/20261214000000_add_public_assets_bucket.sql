-- Public assets bucket for profile DP + certification badges.
-- Apply with: npx supabase db push  (or paste into the Supabase SQL editor)
-- Then upload files: see scripts/upload-assets.mjs

-- 1. Create the public bucket (idempotent)
INSERT INTO storage.buckets (id, name, public)
VALUES ('public-assets', 'public-assets', true)
ON CONFLICT (id) DO NOTHING;

-- 2. Anyone (including anon) can read objects in this bucket
DROP POLICY IF EXISTS "Public read public-assets" ON storage.objects;
CREATE POLICY "Public read public-assets"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'public-assets');

-- 3. Only admins can write/update/delete
DROP POLICY IF EXISTS "Admin write public-assets" ON storage.objects;
CREATE POLICY "Admin write public-assets"
  ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'public-assets'
    AND public.has_role(auth.uid(), 'admin')
  );

DROP POLICY IF EXISTS "Admin update public-assets" ON storage.objects;
CREATE POLICY "Admin update public-assets"
  ON storage.objects
  FOR UPDATE
  USING (
    bucket_id = 'public-assets'
    AND public.has_role(auth.uid(), 'admin')
  );

DROP POLICY IF EXISTS "Admin delete public-assets" ON storage.objects;
CREATE POLICY "Admin delete public-assets"
  ON storage.objects
  FOR DELETE
  USING (
    bucket_id = 'public-assets'
    AND public.has_role(auth.uid(), 'admin')
  );

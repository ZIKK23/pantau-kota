-- Jalankan di Supabase SQL Editor setelah tabel dibuat. Aman dijalankan ulang.
-- Aplikasi menulis lewat Prisma (koneksi server). Browser hanya butuh SELECT
-- untuk Realtime, jadi semua akses tulis dari publishable key ditutup.

BEGIN;

ALTER TABLE "User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Laporan" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Kategori" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Vote" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Komentar" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Notifikasi" ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON "User", "Laporan", "Kategori", "Vote", "Komentar", "Notifikasi" FROM anon, authenticated;
GRANT SELECT ON "Laporan", "Notifikasi" TO authenticated;

-- Id baris "User" milik pengguna yang sedang login
CREATE OR REPLACE FUNCTION public.current_app_user_id() RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$ SELECT id FROM public."User" WHERE email = lower(auth.jwt() ->> 'email') AND "isActive" $$;
REVOKE ALL ON FUNCTION public.current_app_user_id() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.current_app_user_id() TO authenticated;

DROP POLICY IF EXISTS "laporan_select" ON "Laporan";
CREATE POLICY "laporan_select" ON "Laporan" FOR SELECT TO authenticated
  USING ((SELECT public.current_app_user_id()) IS NOT NULL);

DROP POLICY IF EXISTS "notifikasi_select_own" ON "Notifikasi";
CREATE POLICY "notifikasi_select_own" ON "Notifikasi" FOR SELECT TO authenticated
  USING ("userId" = (SELECT public.current_app_user_id()));

DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE "Laporan";
EXCEPTION WHEN duplicate_object THEN null; END $$;
DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE "Notifikasi";
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- Bucket foto: publik untuk dibaca, tulis hanya ke folder milik sendiri
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('laporan', 'laporan', true, 5242880, ARRAY['image/webp'])
ON CONFLICT (id) DO UPDATE
  SET public = true, file_size_limit = 5242880, allowed_mime_types = ARRAY['image/webp'];

DROP POLICY IF EXISTS "foto_insert_own_folder" ON storage.objects;
CREATE POLICY "foto_insert_own_folder" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'laporan'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
    AND (SELECT public.current_app_user_id()) IS NOT NULL
  );

COMMIT;

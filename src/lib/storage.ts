export const FOTO_BUCKET = 'laporan';

/** Hanya terima URL foto dari bucket sendiri, bukan URL sembarang dari klien. */
export function isFotoUrl(value: unknown): value is string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, '');
  return (
    typeof value === 'string' &&
    !!base &&
    value.startsWith(`${base}/storage/v1/object/public/${FOTO_BUCKET}/`)
  );
}

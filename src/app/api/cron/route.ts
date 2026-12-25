import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

// GET /api/cron, dipanggil jadwal di vercel.json empat kali sehari.
// Supabase paket gratis menidurkan proyek yang sepi kueri selama 7 hari, jadi kueri ini
// menjaganya tetap aktif sekaligus memajukan tanggal data demo agar grafik 30 hari terisi.
// Aman tanpa kunci: hanya data demo yang berubah, paling sering sekali dalam 20 jam.
export async function GET() {
  try {
    const [, digeser] = await prisma.$transaction([
      // Panggilan bersamaan mengantre di baris ini, jadi tanggal tidak maju dua kali
      prisma.$queryRaw`SELECT "id" FROM "User" WHERE "email" = 'admin@demo.invalid' FOR UPDATE`,
      prisma.$executeRaw`
        WITH demo AS (
          SELECT "id" FROM "User" WHERE "email" LIKE '%@demo.invalid'
        ), geser AS (
          SELECT (now() AT TIME ZONE 'UTC') - interval '1 day' - max("createdAt") AS jarak
          FROM "Laporan" WHERE "userId" IN (SELECT "id" FROM demo)
        ), komentar AS (
          UPDATE "Komentar" SET "createdAt" = "createdAt" + jarak FROM geser
          WHERE jarak > interval '20 hours' AND "userId" IN (SELECT "id" FROM demo)
        ), notifikasi AS (
          UPDATE "Notifikasi" SET "createdAt" = "createdAt" + jarak FROM geser
          WHERE jarak > interval '20 hours' AND "userId" IN (SELECT "id" FROM demo)
        )
        UPDATE "Laporan" SET "createdAt" = "createdAt" + jarak, "selesaiAt" = "selesaiAt" + jarak FROM geser
        WHERE jarak > interval '20 hours' AND "userId" IN (SELECT "id" FROM demo)`,
    ]);
    return NextResponse.json({ ok: true, digeser });
  } catch (error) {
    console.error('[API /cron GET]', error);
    return NextResponse.json({ error: 'Gagal menjalankan jadwal.' }, { status: 500 });
  }
}

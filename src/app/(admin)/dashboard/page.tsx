import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { ArrowRight } from 'lucide-react';
import DashboardCharts from '@/components/admin/DashboardCharts';
import DashboardStatCards from '@/components/admin/DashboardStatCards';
import PrioritasScore from '@/components/laporan/PrioritasScore';
import { LaporanPhotoCard, LaporanRow } from '@/components/laporan/LaporanCards';
import { calculatePriorityScore } from '@/lib/utils';
import { HOURS_24_MS } from '@/lib/constants';
import { STATUS_CONFIG } from '@/types/laporan';

const TREND_DAYS = 30;

// Zona waktu eksplisit: server produksi berjalan di UTC
const formatHari = (date: Date) =>
  date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', timeZone: 'Asia/Jakarta' });

// Data fetching di server - tidak perlu API call
async function getDashboardStats() {
  const [totalLaporan, menunggu, diproses, selesai, totalUser] = await Promise.all([
    prisma.laporan.count(),
    prisma.laporan.count({ where: { status: 'MENUNGGU' } }),
    prisma.laporan.count({ where: { status: 'DIPROSES' } }),
    prisma.laporan.count({ where: { status: 'SELESAI' } }),
    prisma.user.count({ where: { role: 'WARGA' } }),
  ]);

  const select = {
    id: true,
    judul: true,
    alamat: true,
    status: true,
    prioritas: true,
    voteCount: true,
    foto: true,
    createdAt: true,
    kategori: { select: { nama: true, icon: true } },
    _count: { select: { komentar: true } },
  } as const;
  const [laporanTerbaru, belumDitangani] = await Promise.all([
    prisma.laporan.findMany({ take: 5, orderBy: { createdAt: 'desc' }, select }),
    // Skor hanya bergantung pada suara dan umur, jadi tiga teratas pasti ada
    // di antara tiga puluh paling banyak didukung atau tiga puluh paling lama.
    Promise.all([
      prisma.laporan.findMany({ where: { status: 'MENUNGGU' }, take: 30, orderBy: { voteCount: 'desc' }, select }),
      prisma.laporan.findMany({ where: { status: 'MENUNGGU' }, take: 30, orderBy: { createdAt: 'asc' }, select }),
    ]),
  ]);
  const skor = (l: (typeof laporanTerbaru)[number]) =>
    calculatePriorityScore(l.voteCount, l.createdAt) + (l.prioritas ? 1e6 : 0);
  const perluDitangani = Array.from(new Map(belumDitangani.flat().map((l) => [l.id, l])).values())
    .sort((a, b) => skor(b) - skor(a))
    .slice(0, 3);

  const now = Date.now();
  const [kategori, laporanTrend] = await Promise.all([
    prisma.kategori.findMany({
      where: { laporan: { some: {} } },
      select: { nama: true, icon: true, _count: { select: { laporan: true } } },
      orderBy: { laporan: { _count: 'desc' } },
      take: 6,
    }),
    prisma.laporan.findMany({
      where: { createdAt: { gte: new Date(now - TREND_DAYS * HOURS_24_MS) } },
      select: { createdAt: true },
    }),
  ]);

  const perHari = new Map<string, number>();
  for (const { createdAt } of laporanTrend) {
    const label = formatHari(createdAt);
    perHari.set(label, (perHari.get(label) ?? 0) + 1);
  }

  return {
    totalLaporan, menunggu, diproses, selesai, totalUser, laporanTerbaru, perluDitangani,
    statusData: [
      { name: STATUS_CONFIG.MENUNGGU.label, value: menunggu, color: STATUS_CONFIG.MENUNGGU.color },
      { name: STATUS_CONFIG.DIPROSES.label, value: diproses, color: STATUS_CONFIG.DIPROSES.color },
      { name: STATUS_CONFIG.SELESAI.label, value: selesai, color: STATUS_CONFIG.SELESAI.color },
    ],
    kategoriData: kategori.map((k) => ({ nama: k.nama, icon: k.icon, total: k._count.laporan })),
    trendData: Array.from({ length: TREND_DAYS }, (_, i) => {
      const label = formatHari(new Date(now - (TREND_DAYS - 1 - i) * HOURS_24_MS));
      return { label, total: perHari.get(label) ?? 0 };
    }),
  };
}

export default async function DashboardPage() {
  const stats = await getDashboardStats();

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8">
      <h1 className="text-2xl sm:text-3xl font-display font-semibold text-on-surface">Dashboard</h1>

      <DashboardStatCards
        totalLaporan={stats.totalLaporan}
        menunggu={stats.menunggu}
        diproses={stats.diproses}
        selesai={stats.selesai}
        totalUser={stats.totalUser}
      />

      {stats.perluDitangani.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display font-semibold text-on-surface text-lg">Perlu Ditangani</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:[&>:nth-child(3)]:hidden xl:[&>:nth-child(3)]:flex">
            {stats.perluDitangani.map((l) => (
              <LaporanPhotoCard
                key={l.id}
                item={l}
                href={`/dashboard/laporan/${l.id}`}
                aksi={<PrioritasScore voteCount={l.voteCount} createdAt={l.createdAt.toISOString()} />}
              />
            ))}
          </div>
        </section>
      )}

      <DashboardCharts
        statusData={stats.statusData}
        kategoriData={stats.kategoriData}
        trendData={stats.trendData}
      />

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-semibold text-on-surface text-lg">Terbaru</h2>
          <Link
            href="/kelola-laporan"
            className="inline-flex items-center gap-1 py-2 text-sm font-semibold text-primary hover:text-primary-dim transition-colors"
          >
            Semua
            <ArrowRight className="w-4 h-4" strokeWidth={2} />
          </Link>
        </div>
        {stats.laporanTerbaru.length === 0 ? (
          <p className="py-8 text-sm text-muted-foreground text-center bg-surface-container-lowest rounded-2xl">
            Belum ada laporan
          </p>
        ) : (
          <div className="space-y-3">
            {stats.laporanTerbaru.map((l) => (
              <LaporanRow key={l.id} item={l} href={`/dashboard/laporan/${l.id}`} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

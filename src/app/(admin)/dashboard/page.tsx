import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { DynamicIcon } from '@/components/ui/DynamicIcon';
import DashboardCharts from '@/components/admin/DashboardCharts';
import DashboardStatCards from '@/components/admin/DashboardStatCards';
import StatusBadge from '@/components/ui/Badge';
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

  const laporanTerbaru = await prisma.laporan.findMany({
    take: 5,
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      judul: true,
      status: true,
      createdAt: true,
      kategori: { select: { nama: true, icon: true } },
      user: { select: { name: true } },
    },
  });

  const now = Date.now();
  const [kategori, laporanTrend] = await Promise.all([
    prisma.kategori.findMany({
      where: { laporan: { some: {} } },
      select: { nama: true, _count: { select: { laporan: true } } },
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
    totalLaporan, menunggu, diproses, selesai, totalUser, laporanTerbaru,
    statusData: [
      { name: STATUS_CONFIG.MENUNGGU.label, value: menunggu, color: STATUS_CONFIG.MENUNGGU.color },
      { name: STATUS_CONFIG.DIPROSES.label, value: diproses, color: STATUS_CONFIG.DIPROSES.color },
      { name: STATUS_CONFIG.SELESAI.label, value: selesai, color: STATUS_CONFIG.SELESAI.color },
    ],
    kategoriData: kategori.map((k) => ({ nama: k.nama, total: k._count.laporan })),
    trendData: Array.from({ length: TREND_DAYS }, (_, i) => {
      const label = formatHari(new Date(now - (TREND_DAYS - 1 - i) * HOURS_24_MS));
      return { label, total: perHari.get(label) ?? 0 };
    }),
  };
}

export default async function DashboardPage() {
  const stats = await getDashboardStats();

  return (
    <div className="p-4 sm:p-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-display font-semibold text-on-surface tracking-tight">
          Dashboard
        </h1>
        <p className="text-sm text-[#677177] mt-1">
          Ringkasan aktivitas pelaporan warga
        </p>
      </div>

      {/* Stat Cards */}
      <DashboardStatCards
        totalLaporan={stats.totalLaporan}
        menunggu={stats.menunggu}
        diproses={stats.diproses}
        selesai={stats.selesai}
        totalUser={stats.totalUser}
      />

      <DashboardCharts
        statusData={stats.statusData}
        kategoriData={stats.kategoriData}
        trendData={stats.trendData}
      />

      {/* Laporan Terbaru */}
      <div className="bg-surface-container-low rounded-xl p-4 sm:p-6 overflow-hidden">
        <div className="mb-4 px-2">
          <h2 className="font-display font-semibold text-on-surface text-lg">
            Laporan Terbaru
          </h2>
        </div>
        <div className="space-y-3">
          {stats.laporanTerbaru.length === 0 && (
            <p className="py-8 text-sm text-[#677177] text-center bg-surface-container-lowest rounded-xl">
              Belum ada laporan masuk
            </p>
          )}
          {stats.laporanTerbaru.map((l) => (
              <Link key={l.id} href={`/dashboard/laporan/${l.id}`} className="p-4 sm:p-5 rounded-2xl flex items-center justify-between gap-4 bg-surface-container-lowest hover:-translate-y-0.5 shadow-[0_8px_30px_rgba(42,52,57,0.04)] transition-all">
                <div className="flex items-start gap-4 min-w-0">
                  <div className="mt-0.5 flex-shrink-0 p-2.5 bg-surface-container-low rounded-xl text-[#677177]">
                    <DynamicIcon iconName={l.kategori.icon} className="w-5 h-5 flex-shrink-0" strokeWidth={1.5} />
                  </div>
                  <div className="min-w-0 flex flex-col justify-center">
                    <p className="text-sm font-bold text-on-surface truncate">{l.judul}</p>
                    <p className="text-[11px] font-semibold uppercase tracking-widest text-[#677177] mt-1">
                      {l.user.name} - {l.kategori.nama}
                    </p>
                  </div>
                </div>
                <div className="flex-shrink-0">
                  <StatusBadge status={l.status} />
                </div>
              </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
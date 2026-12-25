import { notFound } from 'next/navigation';
import { getCurrentSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { ArrowLeft, MapPin } from 'lucide-react';
import { DynamicIcon } from '@/components/ui/DynamicIcon';
import StatusBadge from '@/components/ui/Badge';
import KomentarSection from '@/components/komentar/KomentarSection';
import StatusTimeline from '@/components/laporan/StatusTimeline';
import PrioritasScore from '@/components/laporan/PrioritasScore';
import FotoGaleri from '@/components/laporan/FotoGaleri';
import LaporanMeta from '@/components/laporan/LaporanMeta';
import Link from 'next/link';
import AdminStatusUpdater from './AdminStatusUpdater';
import AdminMapView from '@/components/map/AdminMapViewClient';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function AdminDetailLaporanPage({ params }: Props) {
  const { id } = await params;
  const session = await getCurrentSession();

  if (!session || session.user.role !== 'ADMIN') {
    notFound();
  }

  const laporan = await prisma.laporan.findUnique({
    where: { id },
    include: {
      kategori: true,
      user: { select: { id: true, name: true, email: true } },
      _count: { select: { komentar: true } },
    },
  });

  if (!laporan) {
    notFound();
  }

  // Data laporan untuk AdminMapView (dibentuk sesuai tipe LaporanAdminMapItem)
  const laporanMapData = [{
    id: laporan.id,
    judul: laporan.judul,
    latitude: laporan.latitude,
    longitude: laporan.longitude,
    alamat: laporan.alamat,
    status: laporan.status,
    prioritas: laporan.prioritas,
    voteCount: laporan.voteCount,
    createdAt: laporan.createdAt.toISOString(),
    foto: laporan.foto,
    kategori: laporan.kategori,
    user: { id: laporan.user.id, name: laporan.user.name },
    _count: { komentar: laporan._count.komentar },
  }];

  return (
    <div className="w-full min-h-screen overflow-x-hidden bg-surface">
      <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        <div className="mb-6 flex items-start gap-3 sm:gap-4 sm:pr-16">
          <Link
            href="/kelola-laporan"
            className="shrink-0 p-2.5 rounded-full bg-surface-container-lowest hover:bg-surface-container-low transition-colors shadow-ambient text-on-surface"
            aria-label="Kembali ke daftar laporan"
          >
            <ArrowLeft className="w-5 h-5" strokeWidth={2} />
          </Link>
          <div className="min-w-0 space-y-3">
            <h1 className="pt-1 text-xl sm:text-3xl font-display font-semibold text-on-surface leading-tight">
              {laporan.judul}
            </h1>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={laporan.status} />
              {laporan.prioritas && laporan.status !== 'SELESAI' && (
                <span className="px-2 py-0.5 bg-error/10 text-error rounded-full text-[11px] font-bold uppercase tracking-wide">
                  Prioritas
                </span>
              )}
              <PrioritasScore voteCount={laporan.voteCount} createdAt={laporan.createdAt.toISOString()} />
            </div>
            <LaporanMeta
              kategori={laporan.kategori}
              nama={laporan.user.name}
              createdAt={laporan.createdAt}
              voteCount={laporan.voteCount}
            />
          </div>
        </div>

        {/* Desktop: foto + isi | status + peta. Ponsel: foto → status → peta → isi */}
        <div className="grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-[auto_1fr] gap-4 sm:gap-6">
          <div className="lg:col-span-7">
            {laporan.foto.length > 0 && <FotoGaleri foto={laporan.foto} judul={laporan.judul} />}
            {laporan.foto.length === 0 && (
              <div className="h-48 rounded-2xl bg-surface-container-low flex items-center justify-center text-muted-foreground">
                <DynamicIcon iconName={laporan.kategori.icon} className="w-10 h-10" strokeWidth={1.5} />
              </div>
            )}
          </div>

          <div className="lg:col-span-5 lg:row-span-2 space-y-4 sm:space-y-6">
              <section className="bg-surface-container-lowest rounded-2xl shadow-ambient p-5 sm:p-6 space-y-6" aria-label="Status laporan">
                <StatusTimeline
                  status={laporan.status}
                  createdAt={laporan.createdAt.toISOString()}
                  selesaiAt={laporan.selesaiAt ? laporan.selesaiAt.toISOString() : null}
                  catatanAdmin={laporan.catatanAdmin}
                  fotoPenyelesaian={laporan.fotoPenyelesaian}
                />
                <AdminStatusUpdater laporanId={laporan.id} initialStatus={laporan.status} judul={laporan.judul} />
              </section>
              <section className="bg-surface-container-lowest rounded-2xl shadow-ambient p-5 sm:p-6 space-y-4">
                {laporan.alamat && (
                  <p className="flex items-start gap-2 text-sm font-medium leading-relaxed text-on-surface">
                    <MapPin className="w-5 h-5 text-primary shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    {laporan.alamat}
                  </p>
                )}
                <div className="h-56 w-full rounded-xl overflow-hidden">
                  <AdminMapView laporan={laporanMapData} />
                </div>
              </section>
          </div>

          <div className="lg:col-span-7 space-y-4 sm:space-y-6">
            <p className="bg-surface-container-lowest rounded-2xl shadow-ambient p-5 sm:p-6 text-on-surface leading-relaxed whitespace-pre-wrap">{laporan.deskripsi}</p>
            <div className="bg-surface-container-lowest rounded-2xl shadow-ambient p-5 sm:p-6">
              <KomentarSection laporanId={laporan.id} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

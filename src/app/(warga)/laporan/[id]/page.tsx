import { notFound, redirect } from 'next/navigation';
import { getCurrentSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { ArrowLeft, MapPin } from 'lucide-react';
import FotoGaleri from '@/components/laporan/FotoGaleri';
import LaporanMeta from '@/components/laporan/LaporanMeta';
import VoteButton from '@/components/ui/VoteButton';
import KomentarSection from '@/components/komentar/KomentarSection';
import StatusTimeline from '@/components/laporan/StatusTimeline';
import DeleteLaporanButton from '@/components/laporan/DeleteLaporanButton';
import Link from 'next/link';
import MapView from '@/components/map/MapViewClient';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function DetailLaporanPage({ params }: Props) {
  const { id } = await params;
  const session = await getCurrentSession();
  const userId = session?.user?.id;

  // ── Smart Redirect: Admin → Admin Dashboard ──────────────────────────────
  // Jika user adalah admin, redirect ke halaman admin detail
  if (session?.user?.role === 'ADMIN') {
    redirect(`/dashboard/laporan/${id}`);
  }

  const laporan = await prisma.laporan.findUnique({
    where: { id },
    include: {
      kategori: true,
      user: { select: { id: true, name: true } },
      _count: { select: { komentar: true } },
      votes: {
        where: { userId: userId ?? '' },
        select: { id: true },
      },
    },
  });

  if (!laporan) {
    notFound();
  }

  const hasVoted = userId ? (laporan.votes?.length ?? 0) > 0 : false;
  const isOwner = userId === laporan.user.id;

  return (
    <div className="w-full min-h-screen overflow-x-hidden">
      <div className="max-w-6xl mx-auto pb-28 sm:pb-20 pt-24 sm:pt-28 px-4 sm:px-6">
        <div className="mb-6 flex items-start gap-3 sm:gap-4">
          <Link
            href="/beranda"
            className="shrink-0 p-2.5 rounded-full bg-surface-container-lowest hover:bg-surface-container-low transition-colors shadow-ambient"
            aria-label="Kembali ke beranda"
          >
            <ArrowLeft className="w-5 h-5" strokeWidth={2} />
          </Link>
          <div className="flex-1 min-w-0 space-y-3">
            <h1 className="pt-1 text-xl sm:text-3xl font-display font-semibold text-on-surface leading-tight">
              {laporan.judul}
            </h1>
            <LaporanMeta kategori={laporan.kategori} nama={laporan.user.name} createdAt={laporan.createdAt} />
          </div>
          <DeleteLaporanButton
            laporanId={laporan.id}
            createdAt={laporan.createdAt.toISOString()}
            status={laporan.status}
            isOwner={isOwner}
          />
        </div>

        {/* Desktop: foto + isi | status + peta. Ponsel: foto → status → peta → isi */}
        <div className="grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-[auto_1fr] gap-4 sm:gap-6">
          <div className="lg:col-span-7">
            {laporan.foto.length > 0 && <FotoGaleri foto={laporan.foto} judul={laporan.judul} />}
          </div>

          <div className="lg:col-span-5 lg:row-span-2 space-y-4 sm:space-y-6">
              <section className="bg-surface-container-lowest rounded-2xl shadow-ambient p-5 sm:p-6" aria-label="Status laporan">
                <StatusTimeline
                  status={laporan.status}
                  createdAt={laporan.createdAt.toISOString()}
                  selesaiAt={laporan.selesaiAt ? laporan.selesaiAt.toISOString() : null}
                  catatanAdmin={laporan.catatanAdmin}
                  fotoPenyelesaian={laporan.fotoPenyelesaian}
                />
              </section>
              <section className="bg-surface-container-lowest rounded-2xl shadow-ambient p-5 sm:p-6 space-y-4">
                {laporan.alamat && (
                  <p className="flex items-start gap-2 text-sm font-medium leading-relaxed text-on-surface">
                    <MapPin className="w-5 h-5 text-primary shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    {laporan.alamat}
                  </p>
                )}
                <div className="h-56 w-full rounded-xl overflow-hidden">
                  <MapView
                    laporan={[{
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
                      _count: { komentar: laporan._count.komentar },
                    }]}
                  />
                </div>
              </section>
          </div>

          <div className="lg:col-span-7 space-y-4 sm:space-y-6">
            <div className="bg-surface-container-lowest rounded-2xl shadow-ambient p-5 sm:p-6 space-y-5">
              <p className="text-on-surface leading-relaxed whitespace-pre-wrap">{laporan.deskripsi}</p>
              <VoteButton
                laporanId={laporan.id}
                initialVoteCount={laporan.voteCount}
                initialVoted={hasVoted}
                size="lg"
              />
            </div>
            <div className="bg-surface-container-lowest rounded-2xl shadow-ambient p-5 sm:p-6">
              <KomentarSection laporanId={laporan.id} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';

import Link from 'next/link';
import { ArrowRight, Camera, Plus } from 'lucide-react';
import { LaporanPhotoCard, LaporanRow } from '@/components/laporan/LaporanCards';
import StatusCounts, { hitungStatus } from '@/components/laporan/StatusCounts';
import VoteButton from '@/components/ui/VoteButton';
import type { LaporanSaya, LaporanStatus } from '@/types/laporan';

const LIMIT = 3;

interface LaporanWarga {
  id: string;
  judul: string;
  alamat: string | null;
  status: LaporanStatus;
  voteCount: number;
  foto: string[];
  kategori: { nama: string; icon: string | null };
  hasVoted: boolean;
}

function JudulBagian({ judul, href, label }: { judul: string; href: string; label: string }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <h2 className="font-display font-semibold text-on-surface text-lg">{judul}</h2>
      <Link
        href={href}
        className="inline-flex items-center gap-1 py-2 text-sm font-semibold text-primary hover:text-primary-dim transition-colors"
      >
        {label}
        <ArrowRight className="w-4 h-4" strokeWidth={2} />
      </Link>
    </div>
  );
}

// ─── Komponen utama (Client) ────────────────────────────────────────────────
interface DashboardClientProps {
  laporan: LaporanSaya[];
  laporanWarga: LaporanWarga[];
  userName: string;
}

export default function DashboardClient({ laporan, laporanWarga, userName }: DashboardClientProps) {
  return (
    <div className="min-h-screen bg-surface overflow-x-hidden pb-28 sm:pb-12 pt-24 sm:pt-28">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex items-center justify-between gap-4">
          <h1 className="min-w-0 truncate text-2xl sm:text-3xl font-display font-semibold text-on-surface">
            Halo, {userName.split(' ')[0]}!
          </h1>
          {/* Di ponsel tombol ini sudah ada di menu bawah */}
          <Link
            href="/laporan/buat"
            className="hidden sm:inline-flex items-center gap-2 h-12 px-5 bg-primary hover:bg-primary-dim text-white text-sm font-semibold rounded-xl transition-colors shrink-0"
          >
            <Plus className="w-4 h-4" strokeWidth={2.5} />
            Lapor
          </Link>
        </div>

        {laporan.length === 0 ? (
          <Link
            href="/laporan/buat"
            className="flex flex-col items-center gap-4 rounded-2xl bg-surface-container-lowest px-6 py-10 text-center shadow-ambient transition-colors hover:bg-surface-container-low"
          >
            <span className="w-16 h-16 rounded-full bg-primary text-white flex items-center justify-center">
              <Camera className="w-7 h-7" strokeWidth={1.75} />
            </span>
            <span className="text-lg font-semibold text-on-surface">Buat laporan pertama Anda</span>
          </Link>
        ) : (
          <>
            <StatusCounts counts={hitungStatus(laporan)} />
            <section>
              <JudulBagian judul="Laporan Saya" href="/laporan-saya" label="Semua" />
              <div className="space-y-3">
                {laporan.slice(0, LIMIT).map((item) => (
                  <LaporanRow key={item.id} item={item} href={`/laporan/${item.id}`} />
                ))}
              </div>
            </section>
          </>
        )}

        {laporanWarga.length > 0 && (
          <section>
            <JudulBagian judul="Dukung Warga Lain" href="/peta" label="Peta" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {laporanWarga.map((item) => (
                <LaporanPhotoCard
                  key={item.id}
                  item={item}
                  href={`/laporan/${item.id}`}
                  aksi={
                    <VoteButton laporanId={item.id} initialVoteCount={item.voteCount} initialVoted={item.hasVoted} />
                  }
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { ArrowLeft, Camera, ChevronLeft, ChevronRight, Plus, Search, X } from 'lucide-react';
import { LaporanRow } from '@/components/laporan/LaporanCards';
import StatusCounts, { hitungStatus } from '@/components/laporan/StatusCounts';
import type { StatusFilter } from '@/components/laporan/StatusCounts';
import type { LaporanSaya } from '@/types/laporan';

const PAGE_SIZE = 10;

// ─── Komponen utama ──────────────────────────────────────────────────────────
interface LaporanSayaClientProps {
  laporan: LaporanSaya[];
}

export default function LaporanSayaClient({ laporan }: LaporanSayaClientProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<StatusFilter>('');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    let result = laporan;
    if (filterStatus) {
      result = result.filter((l) => l.status === filterStatus);
    }
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      result = result.filter(
        (l) =>
          l.judul.toLowerCase().includes(q) ||
          l.kategori.nama.toLowerCase().includes(q) ||
          (l.alamat ?? '').toLowerCase().includes(q)
      );
    }
    return result;
  }, [laporan, searchTerm, filterStatus]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleFilterChange = (status: StatusFilter) => {
    setFilterStatus(status);
    setPage(1);
  };

  const handleSearchChange = (val: string) => {
    setSearchTerm(val);
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-surface overflow-x-hidden pb-28 sm:pb-12 pt-24 sm:pt-28">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex items-center gap-3 sm:gap-4">
          <Link
            href="/beranda"
            aria-label="Kembali ke beranda"
            className="p-2.5 rounded-full bg-surface-container-lowest hover:bg-surface-container-low text-on-surface shadow-ambient transition-colors"
          >
            <ArrowLeft className="w-5 h-5" strokeWidth={2} />
          </Link>
          <h1 className="flex-1 text-2xl sm:text-3xl font-display font-semibold text-on-surface">Laporan Saya</h1>
          <Link
            href="/laporan/buat"
            className="hidden sm:inline-flex items-center gap-2 h-12 px-5 bg-primary hover:bg-primary-dim text-white text-sm font-semibold rounded-xl transition-colors"
          >
            <Plus className="w-4 h-4" strokeWidth={2.5} />
            Lapor
          </Link>
        </div>

        <StatusCounts counts={hitungStatus(laporan)} value={filterStatus} onChange={handleFilterChange} />

        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" strokeWidth={1.5} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Cari..."
            aria-label="Cari judul, kategori, atau alamat"
            className="w-full h-12 pl-12 pr-12 bg-surface-container-lowest border border-outline-variant/15 rounded-xl text-sm text-on-surface placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
          />
          {searchTerm && (
            <button
              onClick={() => handleSearchChange('')}
              aria-label="Hapus pencarian"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-muted-foreground hover:text-on-surface transition-colors"
            >
              <X className="w-4 h-4" strokeWidth={2} />
            </button>
          )}
        </div>

        {/* Tabel / Daftar Laporan */}
        {laporan.length === 0 ? (
          <div className="flex flex-col items-center gap-4 py-20 text-center bg-surface-container-lowest rounded-2xl shadow-ambient">
            <div className="w-16 h-16 rounded-2xl bg-surface-container-low flex items-center justify-center">
              <Camera className="w-8 h-8 text-primary" strokeWidth={1.5} />
            </div>
            <div>
              <p className="text-base font-bold text-on-surface">Belum ada laporan</p>
            </div>
            <Link
              href="/laporan/buat"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary-dim transition-colors shadow-ambient"
            >
              <Plus className="w-4 h-4" strokeWidth={2} />
              Lapor
            </Link>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center bg-surface-container-lowest rounded-2xl shadow-ambient">
            <Search className="w-8 h-8 text-[#a9b4b9]" strokeWidth={1.5} />
            <p className="text-sm font-bold text-on-surface">Tidak ada hasil</p>
            <button
              onClick={() => { handleSearchChange(''); handleFilterChange(''); }}
              className="px-3 py-2 text-sm font-semibold text-primary hover:text-primary-dim transition-colors"
            >
              Tampilkan semua
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {paginated.map((item) => (
              <LaporanRow key={item.id} item={item} href={`/laporan/${item.id}`} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-2">
            <p className="text-xs text-[#677177]">
              Halaman {page} dari {totalPages}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))} aria-label="Halaman sebelumnya"
                disabled={page === 1}
                className="w-9 h-9 flex items-center justify-center rounded-xl bg-surface-container-lowest shadow-ambient hover:bg-surface-container-low disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4" strokeWidth={2} />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
                .reduce<(number | '...')[]>((acc, p, i, arr) => {
                  if (i > 0 && p - (arr[i - 1] as number) > 1) acc.push('...');
                  acc.push(p);
                  return acc;
                }, [])
                .map((p, i) =>
                  p === '...' ? (
                    <span key={`ellipsis-${i}`} className="w-9 text-center text-xs text-muted-foreground">…</span>
                  ) : (
                    <button
                      key={p}
                      onClick={() => setPage(p as number)}
                      aria-current={page === p ? 'page' : undefined}
                      className={`w-9 h-9 flex items-center justify-center rounded-xl text-xs font-bold transition-colors ${
                        page === p
                          ? 'bg-primary text-white shadow-ambient'
                          : 'bg-surface-container-lowest shadow-ambient hover:bg-surface-container-low text-on-surface'
                      }`}
                    >
                      {p}
                    </button>
                  )
                )}
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))} aria-label="Halaman berikutnya"
                disabled={page === totalPages}
                className="w-9 h-9 flex items-center justify-center rounded-xl bg-surface-container-lowest shadow-ambient hover:bg-surface-container-low disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-4 h-4" strokeWidth={2} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

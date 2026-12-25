'use client';

import { useState, useEffect } from 'react';
import { ArrowUpDown, ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react';
import { useDebounce } from '@/hooks/useDebounce';
import StatusCounts, { hitungStatus } from '@/components/laporan/StatusCounts';
import type { StatusFilter } from '@/components/laporan/StatusCounts';
import { LaporanRow } from '@/components/laporan/LaporanCards';
import { DynamicIcon } from '@/components/ui/DynamicIcon';
import Spinner from '@/components/ui/Spinner';
import type { LaporanAdminMapItem, KategoriItem } from '@/types/laporan';

export default function KelolaLaporanPage() {
  const [laporan, setLaporan] = useState<LaporanAdminMapItem[]>([]);
  const [kategori, setKategori] = useState<KategoriItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<StatusFilter>('');
  const [selectedKategori, setSelectedKategori] = useState<string>('');
  const [sortBy, setSortBy] = useState<'terbaru' | 'prioritas' | 'vote'>('terbaru');

  // Modal states
  const [isKategoriModalOpen, setIsKategoriModalOpen] = useState(false);
  const [isSortModalOpen, setIsSortModalOpen] = useState(false);

  const debouncedSearch = useDebounce(searchQuery, 400);

  // Fetch kategori
  useEffect(() => {
    fetch('/api/kategori?all=true')
      .then((res) => res.json())
      .then((data) => setKategori(data))
      .catch(console.error);
  }, []);

  // Fetch laporan
  useEffect(() => {
    setIsLoading(true);
    const params = new URLSearchParams();
    params.set('adminView', 'true');
    params.set('semua', 'true');
    if (debouncedSearch) params.set('search', debouncedSearch);
    if (selectedKategori) params.set('kategoriId', selectedKategori);

    fetch(`/api/laporan?${params}`)
      .then((res) => res.json())
      .then((data) => {
        setLaporan(Array.isArray(data) ? data : data.laporan ?? []);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setIsLoading(false);
      });
  }, [debouncedSearch, selectedKategori]);

  // Sort laporan
  const sortedLaporan = laporan
    .filter((l) => !selectedStatus || l.status === selectedStatus)
    .sort((a, b) => {
    if (sortBy === 'prioritas') {
      if (a.prioritas !== b.prioritas) return a.prioritas ? -1 : 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    if (sortBy === 'vote') {
      return b.voteCount - a.voteCount;
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const clearSearch = () => setSearchQuery('');
  const isSearchActive = searchQuery.trim().length > 0;
  const activeKategoriName = kategori.find(k => k.id === selectedKategori)?.nama || 'Kategori';
  
  const sortOptions = [
    { value: 'terbaru', label: 'Terbaru' },
    { value: 'prioritas', label: 'Prioritas' },
    { value: 'vote', label: 'Dukungan' },
  ];
  
  const activeSortLabel = sortOptions.find(s => s.value === sortBy)?.label || 'Urutkan';

  return (
    <div className="w-full min-h-screen overflow-x-hidden bg-surface">
      <div className="max-w-7xl mx-auto w-full p-4 sm:p-6 lg:p-8">
        <h1 className="mb-6 text-2xl sm:text-3xl font-display font-semibold text-on-surface">Laporan</h1>

        <StatusCounts counts={hitungStatus(laporan)} value={selectedStatus} onChange={setSelectedStatus} />

        <div className="my-6 flex flex-col lg:flex-row gap-3">
          {/* Search Bar */}
          <div className="relative flex-1">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground"
              strokeWidth={1.5}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari..."
              aria-label="Cari laporan"
              className="w-full pl-12 pr-12 h-12 bg-surface-container-lowest rounded-xl border border-outline-variant/15 focus:border-primary focus:outline-none text-sm text-on-surface placeholder:text-muted-foreground"
            />
            {isSearchActive && (
              <button
                onClick={clearSearch} aria-label="Hapus pencarian"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-error transition-colors"
              >
                <X className="w-5 h-5" strokeWidth={2} />
              </button>
            )}
          </div>

          <div className="flex gap-2">
            {/* Kategori Button */}
            <button
              onClick={() => setIsKategoriModalOpen(true)}
              className={`flex-1 lg:flex-none min-w-0 h-12 flex items-center justify-between gap-2 px-4 rounded-xl text-sm font-medium transition-all border ${
                selectedKategori
                  ? 'bg-primary/10 border-primary text-primary'
                  : 'bg-surface-container-lowest border-outline-variant/15 text-on-surface hover:bg-surface-container-high'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <SlidersHorizontal className="w-4 h-4" strokeWidth={1.5} />
                <span className="truncate">{selectedKategori ? activeKategoriName : 'Kategori'}</span>
              </div>
              <ChevronDown className="w-4 h-4 shrink-0 opacity-70" strokeWidth={1.5} />
            </button>

            {/* Sort Button */}
            <button
              onClick={() => setIsSortModalOpen(true)}
              className="flex-1 lg:flex-none min-w-0 h-12 flex items-center justify-between gap-2 px-4 rounded-xl text-sm font-medium transition-all border bg-surface-container-lowest border-outline-variant/15 text-on-surface hover:bg-surface-container-high"
            >
              <div className="flex items-center gap-2 min-w-0">
                <ArrowUpDown className="w-4 h-4" strokeWidth={1.5} />
                <span className="truncate">{activeSortLabel}</span>
              </div>
              <ChevronDown className="w-4 h-4 shrink-0 opacity-70" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Kategori Modal Popup */}
        {isKategoriModalOpen && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 px-4">
            <div className="bg-surface-container-lowest rounded-2xl shadow-ambient w-full max-w-sm overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between p-5 bg-surface-container-low">
                <h3 className="font-display font-semibold text-on-surface text-lg">Pilih Kategori</h3>
                <button
                  onClick={() => setIsKategoriModalOpen(false)} aria-label="Tutup"
                  className="p-1.5 rounded-xl text-muted-foreground hover:bg-surface-container-low hover:text-on-surface transition-colors"
                >
                  <X className="w-5 h-5" strokeWidth={2} />
                </button>
              </div>
              <div className="p-3 max-h-[60vh] overflow-y-auto space-y-1">
                <button
                  onClick={() => {
                    setSelectedKategori('');
                    setIsKategoriModalOpen(false);
                  }}
                  className={`w-full text-left px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                    selectedKategori === '' ? 'text-white bg-primary' : 'text-on-surface hover:bg-surface-container-low'
                  }`}
                >
                  Semua Kategori
                </button>
                {kategori.map((kat) => (
                  <button
                    key={kat.id}
                    onClick={() => {
                      setSelectedKategori(kat.id);
                      setIsKategoriModalOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                      selectedKategori === kat.id ? 'text-white bg-primary' : 'text-on-surface hover:bg-surface-container-low'
                    }`}
                  >
                    <DynamicIcon 
                      iconName={kat.icon} 
                      className={`w-5 h-5 ${selectedKategori === kat.id ? 'text-white' : 'text-muted-foreground'}`} 
                      strokeWidth={1.5} 
                    />
                    {kat.nama}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Sort Modal Popup */}
        {isSortModalOpen && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 px-4">
            <div className="bg-surface-container-lowest rounded-2xl shadow-ambient w-full max-w-sm overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between p-5 bg-surface-container-low">
                <h3 className="font-display font-semibold text-on-surface text-lg">Urutkan Berdasarkan</h3>
                <button
                  onClick={() => setIsSortModalOpen(false)} aria-label="Tutup"
                  className="p-1.5 rounded-xl text-muted-foreground hover:bg-surface-container-low hover:text-on-surface transition-colors"
                >
                  <X className="w-5 h-5" strokeWidth={2} />
                </button>
              </div>
              <div className="p-3 space-y-1">
                {sortOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => {
                      setSortBy(option.value as 'terbaru' | 'prioritas' | 'vote');
                      setIsSortModalOpen(false);
                    }}
                    className={`w-full text-left px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                      sortBy === option.value ? 'text-white bg-primary' : 'text-on-surface hover:bg-surface-container-low'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-20">
            <Spinner size="lg" />
          </div>
        )}

        {/* Empty State */}
        {!isLoading && sortedLaporan.length === 0 && (
          <div className="bg-surface-container-lowest rounded-2xl shadow-ambient p-12 text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-surface-container-low rounded-full flex items-center justify-center">
              <Search className="w-8 h-8 text-muted-foreground" strokeWidth={1.5} />
            </div>
            <h3 className="text-lg font-semibold text-on-surface mb-2">
              Tidak ada laporan ditemukan
            </h3>
            <p className="text-sm text-muted-foreground">
              Coba ubah filter
            </p>
          </div>
        )}

        {/* Laporan List */}
        {!isLoading && sortedLaporan.length > 0 && (
          <div className="space-y-3">
            {sortedLaporan.map((item) => (
              <LaporanRow key={item.id} item={item} href={`/dashboard/laporan/${item.id}`} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

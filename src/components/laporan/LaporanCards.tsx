import Link from 'next/link';
import type { ReactNode } from 'react';
import { Calendar, ChevronRight, Flame, MapPin, MessageCircle, ThumbsUp } from 'lucide-react';
import { DynamicIcon } from '@/components/ui/DynamicIcon';
import StatusBadge from '@/components/ui/Badge';
import type { LaporanStatus } from '@/types/laporan';

interface LaporanRingkas {
  id: string;
  judul: string;
  status: LaporanStatus;
  prioritas?: boolean;
  foto: string[];
  kategori: { nama: string; icon: string | null };
}

function Foto({ item, className }: { item: LaporanRingkas; className: string }) {
  if (!item.foto[0]) {
    return (
      <div className={`flex items-center justify-center text-muted-foreground ${className}`}>
        <DynamicIcon iconName={item.kategori.icon} className="w-7 h-7" strokeWidth={1.5} />
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={item.foto[0]} alt="" loading="lazy" className={`object-cover ${className}`} />
  );
}

/** Baris laporan: foto kecil, judul, status, dan angka. */
export function LaporanRow({
  item,
  href,
}: {
  item: LaporanRingkas & { voteCount: number; createdAt: string | Date; _count: { komentar: number } };
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-4 rounded-2xl bg-surface-container-lowest p-3 pr-4 shadow-ambient transition-colors hover:bg-surface-container-low"
    >
      <div className="w-20 h-20 sm:w-28 shrink-0 overflow-hidden rounded-xl bg-surface-container-high">
        <Foto item={item} className="w-full h-full" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <StatusBadge status={item.status} />
          {item.prioritas && item.status !== 'SELESAI' && (
            <span
              title="Prioritas"
              className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-error/10 text-error"
            >
              <Flame className="w-3 h-3" strokeWidth={2.5} aria-hidden="true" />
              <span className="sr-only">Prioritas</span>
            </span>
          )}
        </div>
        <h3 className="mt-1.5 text-sm sm:text-base font-semibold leading-snug text-on-surface line-clamp-2 sm:line-clamp-1 group-hover:text-primary transition-colors">
          {item.judul}
        </h3>
        <div className="mt-1.5 flex items-center gap-3 sm:gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
            {new Date(item.createdAt).toLocaleDateString('id-ID', {
              day: 'numeric',
              month: 'short',
              timeZone: 'Asia/Jakarta',
            })}
          </span>
          <span className="flex items-center gap-1" title="Dukungan">
            <ThumbsUp className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
            {item.voteCount}
            <span className="sr-only"> dukungan</span>
          </span>
          <span className="flex items-center gap-1" title="Komentar">
            <MessageCircle className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
            {item._count.komentar}
            <span className="sr-only"> komentar</span>
          </span>
        </div>
      </div>
      <ChevronRight className="hidden sm:block w-5 h-5 shrink-0 text-muted-foreground" strokeWidth={1.5} aria-hidden="true" />
    </Link>
  );
}

/** Kartu laporan berfoto besar; `aksi` tampil di pojok kanan bawah. */
export function LaporanPhotoCard({
  item,
  href,
  aksi,
}: {
  item: LaporanRingkas & { alamat: string | null };
  href: string;
  aksi: ReactNode;
}) {
  return (
    <article className="flex flex-col bg-surface-container-lowest rounded-2xl shadow-ambient overflow-hidden">
      <Link href={href} className="group flex-1">
        <div className="relative aspect-[16/10] bg-surface-container-high overflow-hidden">
          <Foto
            item={item}
            className="w-full h-full transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.03]"
          />
          <span className="absolute top-3 left-3">
            <StatusBadge status={item.status} />
          </span>
        </div>
        <h3 className="px-4 pt-4 text-base font-semibold text-on-surface leading-snug line-clamp-2 group-hover:text-primary transition-colors">
          {item.judul}
        </h3>
      </Link>
      <div className="flex items-center justify-between gap-3 px-4 pt-2 pb-3 min-h-14">
        <span className="flex items-center gap-1 min-w-0 text-xs text-muted-foreground">
          {item.alamat && (
            <>
              <MapPin className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span className="truncate">{item.alamat.split(',')[0]}</span>
            </>
          )}
        </span>
        {aksi}
      </div>
    </article>
  );
}

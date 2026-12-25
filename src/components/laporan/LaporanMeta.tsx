import { Calendar, ThumbsUp, User } from 'lucide-react';
import { DynamicIcon } from '@/components/ui/DynamicIcon';

/** Kategori, pelapor, tanggal, dan dukungan dalam satu baris ikon. */
export default function LaporanMeta({
  kategori,
  nama,
  createdAt,
  voteCount,
}: {
  kategori: { nama: string; icon: string | null };
  nama: string;
  createdAt: Date;
  voteCount?: number;
}) {
  const item = 'flex items-center gap-1.5';
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
      <span className={item}>
        <DynamicIcon iconName={kategori.icon} className="w-4 h-4" strokeWidth={1.5} />
        {kategori.nama}
      </span>
      <span className={item}>
        <User className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
        {nama}
      </span>
      <span className={item}>
        <Calendar className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
        {createdAt.toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          timeZone: 'Asia/Jakarta',
        })}
      </span>
      {voteCount !== undefined && (
        <span className={item} title="Dukungan">
          <ThumbsUp className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
          {voteCount}
          <span className="sr-only"> dukungan</span>
        </span>
      )}
    </div>
  );
}

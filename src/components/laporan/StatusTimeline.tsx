import { Check, MessageSquareText } from 'lucide-react';
import { STATUS_CONFIG } from '@/types/laporan';
import type { LaporanStatus } from '@/types/laporan';
import { STATUS_ICON } from './StatusCounts';

interface StatusTimelineProps {
  status: LaporanStatus;
  createdAt: string;
  selesaiAt?: string | null;
  catatanAdmin?: string | null;
  fotoPenyelesaian?: string | null;
}

const STEPS = ['MENUNGGU', 'DIPROSES', 'SELESAI'] as const;

const formatTanggal = (iso: string) =>
  new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', timeZone: 'Asia/Jakarta' });

/** Tiga tahap penanganan laporan, plus tanggapan admin saat selesai. */
export default function StatusTimeline({
  status,
  createdAt,
  selesaiAt,
  catatanAdmin,
  fotoPenyelesaian,
}: StatusTimelineProps) {
  const current = STEPS.indexOf(status);
  const tanggal = [createdAt, null, status === 'SELESAI' ? selesaiAt : null];

  return (
    <div className="space-y-6">
      <ol className="grid grid-cols-3">
        {STEPS.map((step, i) => {
          const lewat = i < current;
          const Icon = lewat ? Check : STATUS_ICON[step];
          return (
            <li
              key={step}
              aria-current={i === current ? 'step' : undefined}
              className="relative flex flex-col items-center text-center"
            >
              {i > 0 && (
                <span className="absolute top-[22px] right-1/2 w-full h-1 bg-surface-container-high" aria-hidden="true">
                  {i <= current && (
                    <span
                      className="timeline-fill block h-full bg-primary"
                      style={{ animationDelay: `${(i - 1) * 0.3}s` }}
                    />
                  )}
                </span>
              )}
              <span
                className={`relative z-10 w-12 h-12 rounded-full flex items-center justify-center ring-4 ring-surface-container-lowest ${
                  i === current
                    ? STATUS_CONFIG[step].bgClass
                    : lewat
                      ? 'bg-primary text-white'
                      : 'bg-surface-container-high text-muted-foreground'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
              </span>
              <span className={`mt-2 text-sm ${i === current ? 'font-semibold text-on-surface' : 'text-muted-foreground'}`}>
                {STATUS_CONFIG[step].label}
              </span>
              {tanggal[i] && <span className="text-xs text-muted-foreground">{formatTanggal(tanggal[i]!)}</span>}
            </li>
          );
        })}
      </ol>

      {status === 'SELESAI' && (catatanAdmin || fotoPenyelesaian) && (
        <div className="overflow-hidden rounded-xl bg-green-50">
          {fotoPenyelesaian && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={fotoPenyelesaian} alt="Bukti penyelesaian laporan" className="w-full h-48 object-cover" />
          )}
          {catatanAdmin && (
            <p className="flex items-start gap-3 p-4 text-sm text-green-900 leading-relaxed">
              <MessageSquareText className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
              <span><span className="sr-only">Tanggapan admin: </span>{catatanAdmin}</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}

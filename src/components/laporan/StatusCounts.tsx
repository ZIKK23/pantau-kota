import { CheckCircle, Clock, Layers, Wrench } from 'lucide-react';
import { STATUS_CONFIG } from '@/types/laporan';
import type { LaporanStatus } from '@/types/laporan';

export const STATUS_ICON = { MENUNGGU: Clock, DIPROSES: Wrench, SELESAI: CheckCircle } as const;

export type StatusFilter = LaporanStatus | '';

const ITEMS = [
  { value: '' as StatusFilter, label: 'Semua', Icon: Layers, tone: 'bg-primary/10 text-primary' },
  ...(['MENUNGGU', 'DIPROSES', 'SELESAI'] as const).map((status) => ({
    value: status as StatusFilter,
    label: STATUS_CONFIG[status].label,
    Icon: STATUS_ICON[status],
    tone: STATUS_CONFIG[status].bgClass,
  })),
];

export function hitungStatus(laporan: { status: LaporanStatus }[]) {
  const counts = { '': laporan.length, MENUNGGU: 0, DIPROSES: 0, SELESAI: 0 };
  for (const { status } of laporan) counts[status]++;
  return counts;
}

/** Jumlah laporan per status, sekaligus filter bila `onChange` diisi. */
export default function StatusCounts({
  counts,
  value,
  onChange,
}: {
  counts: Record<StatusFilter, number>;
  value?: StatusFilter;
  onChange?: (status: StatusFilter) => void;
}) {
  return (
    <div className="grid grid-cols-4 gap-2 sm:gap-3">
      {ITEMS.map(({ value: status, label, Icon, tone }) => {
        const isi = (
          <>
            <span className={`w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center shrink-0 ${tone}`}>
              <Icon className="w-4 h-4 sm:w-5 sm:h-5" strokeWidth={2} />
            </span>
            <span className="min-w-0">
              <span className="block text-2xl font-display font-bold leading-none tabular-nums text-on-surface">
                {counts[status]}
              </span>
              <span className="block mt-1.5 text-[11px] sm:text-sm font-medium text-muted-foreground">
                {label}
              </span>
            </span>
          </>
        );
        const kelas =
          'flex flex-col xl:flex-row items-center gap-2 xl:gap-4 rounded-2xl bg-surface-container-lowest px-1 py-3 sm:p-4 text-center xl:text-left shadow-ambient';

        if (!onChange) return <div key={status} className={kelas}>{isi}</div>;
        const aktif = value === status;
        return (
          <button
            key={status}
            type="button"
            aria-pressed={aktif}
            onClick={() => onChange(status)}
            className={`${kelas} transition-colors ${
              aktif ? 'ring-2 ring-primary' : 'hover:bg-surface-container-low'
            }`}
          >
            {isi}
          </button>
        );
      })}
    </div>
  );
}

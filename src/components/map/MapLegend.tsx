import { PRIORITY_COLOR, STATUS_CONFIG } from '@/types/laporan';

const ITEMS = [{ label: 'Prioritas', color: PRIORITY_COLOR }, ...Object.values(STATUS_CONFIG)];

/** Arti warna pin di peta. */
export default function MapLegend() {
  return (
    <ul className="bg-surface-container-lowest rounded-xl px-3 py-2.5 shadow-ambient space-y-1.5">
      {ITEMS.map(({ label, color }) => (
        <li key={label} className="flex items-center gap-2 text-xs font-medium text-on-surface">
          <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: color }} />
          {label}
        </li>
      ))}
    </ul>
  );
}

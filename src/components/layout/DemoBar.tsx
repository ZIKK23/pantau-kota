'use client';

import { usePathname } from 'next/navigation';
import { ArrowLeftRight, Eye } from 'lucide-react';
import { mulaiDemo } from '@/lib/demo';

export default function DemoBar({ role }: { role: 'WARGA' | 'ADMIN' }) {
  const lawan = role === 'ADMIN' ? 'warga' : 'admin';
  // Halaman peta setinggi layar, jadi tidak butuh ruang tambahan (lihat globals.css)
  const petaPenuh = usePathname().endsWith('/peta');
  return (
    <div
      className={`${petaPenuh ? '' : 'demo-bar'} fixed z-[1100] left-1/2 -translate-x-1/2 bottom-[5.75rem] sm:bottom-5 flex items-center gap-2 whitespace-nowrap rounded-full bg-on-surface p-1 pl-3.5 text-xs font-semibold text-white shadow-[0_8px_30px_rgba(42,52,57,0.3)]`}
    >
      <Eye className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
      <span className="max-[359px]:sr-only">Demo</span>
      <button
        type="button"
        onClick={() => mulaiDemo(lawan)}
        className="flex h-9 items-center gap-1.5 rounded-full bg-white/15 px-3.5 transition-colors hover:bg-white/25"
      >
        <ArrowLeftRight className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
        Jadi {lawan === 'admin' ? 'Admin' : 'Warga'}
      </button>
    </div>
  );
}

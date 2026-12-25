'use client';

import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/** Foto laporan yang bisa digeser, dengan panah dan titik posisi. */
export default function FotoGaleri({ foto, judul }: { foto: string[]; judul: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [aktif, setAktif] = useState(0);

  const geser = (ke: number) => {
    const el = track.current;
    if (!el) return;
    const halus = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ left: ke * el.clientWidth, behavior: halus ? 'smooth' : 'auto' });
  };

  return (
    <div className="relative h-72 sm:h-96 rounded-2xl overflow-hidden bg-surface-container-high shadow-ambient">
      <div
        ref={track}
        onScroll={(e) => setAktif(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="flex h-full overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {foto.map((url, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={url + i}
            src={url}
            alt={`Foto ${i + 1}: ${judul}`}
            className="shrink-0 w-full h-full object-cover snap-center"
          />
        ))}
      </div>
      {foto.length > 1 && (
        <>
          {([
            { ke: aktif - 1, label: 'Foto sebelumnya', Icon: ChevronLeft, sisi: 'left-3' },
            { ke: aktif + 1, label: 'Foto berikutnya', Icon: ChevronRight, sisi: 'right-3' },
          ]).map(({ ke, label, Icon, sisi }) => (
            <button
              key={sisi}
              type="button"
              aria-label={label}
              disabled={ke < 0 || ke >= foto.length}
              onClick={() => geser(ke)}
              className={`absolute top-1/2 -translate-y-1/2 ${sisi} w-10 h-10 rounded-full bg-surface-container-lowest text-on-surface flex items-center justify-center shadow-ambient transition-opacity disabled:opacity-0`}
            >
              <Icon className="w-5 h-5" strokeWidth={2} />
            </button>
          ))}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 rounded-full bg-black/50 px-2.5 py-1.5" aria-hidden="true">
            {foto.map((url, i) => (
              <span key={url + i} className={`w-2 h-2 rounded-full ${i === aktif ? 'bg-white' : 'bg-white/40'}`} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

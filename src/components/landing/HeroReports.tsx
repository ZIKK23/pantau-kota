"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ThumbsUp } from "lucide-react";
import StatusBadge from "@/components/ui/Badge";
import { HERO_FRAME } from "@/components/landing/HeroCity";
import MapPinShape from "@/components/landing/MapPinShape";
import { STATUS_CONFIG } from "@/types/laporan";

// x, y = ujung pin, tepat di atas masalah yang digambar di HeroCity
const REPORTS = [
  { status: "MENUNGGU", judul: "Aspal retak di Jl. Soekarno-Hatta", dukungan: 24, foto: "1635068741358-ab1b9813623f", x: 480, y: 814 },
  { status: "DIPROSES", judul: "Selokan tersumbat di Cihampelas", dukungan: 17, foto: "1789018944652-ff9d5583e173", x: 680, y: 818 },
  { status: "MENUNGGU", judul: "Pohon tumbang di Jl. Ir. H. Juanda", dukungan: 31, foto: "1767416129512-2012f3156f5b", x: 890, y: 782 },
  { status: "SELESAI", judul: "Lampu jalan mati di Jl. Dipatiukur", dukungan: 9, foto: "1782821826858-9cf8296f3ca2", x: 1050, y: 714 },
] as const;

/** Pin di atas ilustrasi kota; kartunya bergantian menampilkan laporan milik pin yang aktif. */
export default function HeroReports() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      clearInterval(timer);
      if (entry.isIntersecting) timer = setInterval(() => setActive((i) => (i + 1) % REPORTS.length), 3600);
    });
    observer.observe(rootRef.current!);
    return () => {
      clearInterval(timer);
      observer.disconnect();
    };
  }, []);

  const report = REPORTS[active];

  return (
    <>
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" className={`${HERO_FRAME} pointer-events-none`} aria-hidden="true">
        {REPORTS.map((item, i) => (
          <g key={item.judul} transform={`translate(${item.x} ${item.y})`}>
            <g className="landing-pin" style={{ animationDelay: `${0.7 + i * 0.13}s` }}>
              {i === active && (
                <ellipse className="pin-ring" rx="46" ry="15" fill={STATUS_CONFIG[item.status].color} />
              )}
              <g className={`transition-transform duration-500 ease-out ${i === active ? "scale-125" : ""}`}>
                <svg x="-28" y="-72" width="56" height="73" viewBox="0 0 40 52" overflow="visible">
                  <MapPinShape color={STATUS_CONFIG[item.status].color} />
                </svg>
              </g>
            </g>
          </g>
        ))}
      </svg>

      {/* Ruang untuk kota dan kartu di layar kecil */}
      <div ref={rootRef} className="max-lg:relative flex-1 min-h-[calc(58vw+7rem)] sm:min-h-[calc(38vw+7rem)] lg:min-h-[24rem]" aria-hidden="true">
      <div
        className="landing-card absolute bottom-4 left-4 right-4 max-w-[18.5rem] mx-auto lg:mx-0 lg:bottom-auto lg:left-auto lg:top-[25%] lg:right-[max(1.5rem,calc(50%-34.5rem))] lg:max-w-none lg:w-[20rem] xl:w-[22rem] bg-surface-container-lowest rounded-2xl shadow-[0_12px_40px_rgba(42,52,57,0.16)] p-2 lg:p-3 overflow-hidden"
        style={{ animationDelay: "0.95s" }}
      >
        <div key={active} className="hero-report flex items-center lg:items-stretch gap-3 lg:gap-3.5">
          <div className="hero-report-photo relative w-16 h-16 lg:w-24 lg:h-24 shrink-0 rounded-[10px] lg:rounded-xl overflow-hidden">
            <Image src={`https://images.unsplash.com/photo-${report.foto}?auto=format&fit=crop&q=70&w=240&h=240`} alt="" fill sizes="96px" className="object-cover" />
          </div>
          <div className="min-w-0 flex-1 flex flex-col py-0.5">
            <div className="flex items-center justify-between">
              <StatusBadge status={report.status} />
              <span className="lg:hidden pr-1 text-[11px] text-muted-foreground">Contoh</span>
              <span className="hidden lg:inline-flex items-center gap-1 text-xs font-semibold text-primary tabular-nums">
                <ThumbsUp className="w-3.5 h-3.5" strokeWidth={2} />
                {report.dukungan}
              </span>
            </div>
            <p className="mt-1.5 lg:mt-2 text-[13px] lg:text-sm font-semibold text-on-surface leading-snug">{report.judul}</p>
            <p className="hidden lg:block mt-auto text-xs text-muted-foreground">Contoh laporan</p>
          </div>
        </div>
      </div>
      </div>
    </>
  );
}

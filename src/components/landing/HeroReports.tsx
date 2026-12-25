"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ThumbsUp } from "lucide-react";
import StatusBadge from "@/components/ui/Badge";
import MapPinShape from "@/components/landing/MapPinShape";
import { STATUS_CONFIG } from "@/types/laporan";

const REPORTS = [
  { status: "MENUNGGU", judul: "Aspal retak di Jl. Soekarno-Hatta", dukungan: 24, foto: "1635068741358-ab1b9813623f", pin: "right-[19%] bottom-[34%] sm:right-[24%] sm:bottom-[30%]", size: "w-10 sm:w-14" },
  { status: "DIPROSES", judul: "Selokan tersumbat di Cihampelas", dukungan: 17, foto: "1789018944652-ff9d5583e173", pin: "left-[14%] bottom-[33%] sm:left-[16%] sm:bottom-[26%]", size: "w-8 sm:w-11" },
  { status: "SELESAI", judul: "Pohon tumbang di Jl. Ir. H. Juanda", dukungan: 31, foto: "1767416129512-2012f3156f5b", pin: "left-[47%] bottom-[37%] sm:left-[44%] sm:bottom-[15%]", size: "w-8 sm:w-11" },
  { status: "MENUNGGU", judul: "Lampu jalan mati di Jl. Dipatiukur", dukungan: 9, foto: "1782821826858-9cf8296f3ca2", pin: "hidden sm:block left-[60%] bottom-[33%]", size: "w-8" },
] as const;

/** Pin di atas foto kota; kartunya bergantian menampilkan laporan milik pin yang aktif. */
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
    <div ref={rootRef} className="absolute inset-0" aria-hidden="true">
      {REPORTS.map((item, i) => (
        <div key={item.judul} className={`landing-pin absolute ${item.pin} ${item.size}`} style={{ animationDelay: `${0.35 + i * 0.13}s` }}>
          {i === active && (
            <span className="pin-ring absolute left-1/2 bottom-0 w-[160%] aspect-square rounded-full" style={{ backgroundColor: STATUS_CONFIG[item.status].color }} />
          )}
          <div className={`relative origin-bottom transition-transform duration-500 ease-out ${i === active ? "scale-125" : ""}`}>
            <MapPinShape color={STATUS_CONFIG[item.status].color} />
          </div>
        </div>
      ))}

      <div
        className="landing-card absolute left-4 right-4 bottom-5 sm:left-auto sm:right-[6%] sm:bottom-[7%] sm:w-[22rem] bg-surface-container-lowest rounded-2xl shadow-ambient p-3 overflow-hidden"
        style={{ animationDelay: "0.95s" }}
      >
        <div key={active} className="hero-report flex gap-3.5">
          <div className="hero-report-photo relative w-24 h-24 shrink-0 rounded-xl overflow-hidden">
            <Image src={`https://images.unsplash.com/photo-${report.foto}?auto=format&fit=crop&q=70&w=240&h=240`} alt="" fill sizes="96px" className="object-cover" />
          </div>
          <div className="min-w-0 flex-1 flex flex-col py-0.5">
            <div className="flex items-center justify-between">
              <StatusBadge status={report.status} />
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary tabular-nums">
                <ThumbsUp className="w-3.5 h-3.5" strokeWidth={2} />
                {report.dukungan}
              </span>
            </div>
            <p className="mt-2 text-sm font-semibold text-on-surface leading-snug">{report.judul}</p>
            <p className="mt-auto text-xs text-muted-foreground">Contoh laporan</p>
          </div>
        </div>
      </div>
    </div>
  );
}

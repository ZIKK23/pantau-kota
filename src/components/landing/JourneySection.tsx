"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Bell, ThumbsUp } from "lucide-react";
import CityMap, { onMap } from "@/components/landing/CityMap";
import StatusBadge from "@/components/ui/Badge";
import { STATUS_CONFIG } from "@/types/laporan";

const FOTO =
  "https://images.unsplash.com/photo-1635068741358-ab1b9813623f?auto=format&fit=crop&q=75&w=900&h=675";
const DUKUNGAN = 24;

const STEPS = [
  {
    title: "Foto dan tandai lokasinya",
    body: "Ambil foto, pilih kategori, lalu tentukan titiknya di peta atau lewat GPS.",
  },
  {
    title: "Warga lain ikut mendukung",
    body: "Setiap dukungan menaikkan skor prioritas. Laporan serupa di sekitar lokasi juga terdeteksi, jadi tidak menumpuk.",
  },
  {
    title: "Petugas mulai menangani",
    body: "Begitu status berubah menjadi Diproses, pelapor langsung mendapat notifikasi.",
  },
  {
    title: "Selesai, dengan catatannya",
    body: "Hasil perbaikan tercatat di halaman laporan dan bisa dilihat semua warga.",
  },
];

// Lokasi laporan ada di persimpangan (800, 360) pada kisi jalan
const [PX, PY] = onMap(800, 360);
const SUPPORTERS = [
  [-120, -95], [-150, 40], [-70, 130], [95, 120], [140, -30], [70, -165], [-40, -190],
];
const PIN_PATH = "M0 0C0 0 27 -28 27 -47A27 27 0 0 0 -27 -47C-27 -28 0 0 0 0Z";
const BIRU = STATUS_CONFIG.DIPROSES.color;

/**
 * Markup menampilkan keadaan akhir (Selesai). GSAP yang memundurkannya ke awal,
 * jadi isi tetap utuh tanpa JS atau saat reduced motion.
 */
export default function JourneySection() {
  const rootRef = useRef<HTMLElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(rootRef);

    mm.add(
      {
        desktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        mobile: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
      },
      (context) => {
        const { desktop } = context.conditions as { desktop: boolean };
        const line = desktop ? "center" : "75%";
        const count = { value: 1 };
        const renderCount = () => {
          if (countRef.current) countRef.current.textContent = String(Math.round(count.value));
        };
        renderCount();

        const origin = `${PX} ${PY}`;
        gsap.set(".journey-photo", { autoAlpha: 1 });

        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: ".journey-steps", start: `top ${line}`, end: `bottom ${line}`, scrub: 0.5 },
          })
          // Kamera mundur dari lokasi laporan sampai kotanya terlihat
          .fromTo(".journey-map", { scale: desktop ? 1.7 : 1.15, svgOrigin: origin }, { scale: 1, svgOrigin: origin, duration: 0.45 }, 0.1)
          // 1 → 2: foto mengecil menjadi pin
          .to(".journey-photo", { scale: 0.05, transformOrigin: "50% 100%", duration: 0.1 }, 0.16)
          .to(".journey-photo", { autoAlpha: 0, duration: 0.02 }, 0.24)
          .from(".journey-pin", { scale: 0, transformOrigin: "50% 100%", duration: 0.04 }, 0.24)
          // 2: dukungan
          .from(".journey-link", { strokeDashoffset: 1, stagger: 0.018, duration: 0.05 }, 0.27)
          .from(".journey-supporter", { scale: 0, transformOrigin: "50% 50%", stagger: 0.018, duration: 0.04 }, 0.27)
          .to(count, { value: DUKUNGAN, duration: 0.16, onUpdate: renderCount }, 0.27)
          // 3: diproses, rute tergambar lalu truk petugas berangkat
          .fromTo(".journey-pin-fill", { fill: STATUS_CONFIG.MENUNGGU.color }, { fill: BIRU, duration: 0.03, immediateRender: true }, 0.52)
          .fromTo(".journey-badge-0", { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.02 }, 0.52)
          .fromTo(".journey-badge-1", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.02 }, 0.52)
          .fromTo(".journey-toast", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.04, ease: "power2.out" }, 0.53)
          .from(".journey-route", { strokeDashoffset: 1, duration: 0.1 }, 0.52)
          .fromTo(".journey-truck", { x: 1100, y: 610, rotation: 180 }, { x: 960, duration: 0.05 }, 0.58)
          .to(".journey-truck", { rotation: 270, duration: 0.008 }, 0.63)
          .to(".journey-truck", { y: 480, duration: 0.045 }, 0.635)
          .to(".journey-truck", { rotation: 180, duration: 0.008 }, 0.68)
          .to(".journey-truck", { x: 800, duration: 0.055 }, 0.685)
          .to(".journey-truck", { rotation: 270, duration: 0.008 }, 0.74)
          .to(".journey-truck", { y: 408, duration: 0.03 }, 0.745)
          // 4: selesai
          .to(".journey-toast", { autoAlpha: 0, y: -12, duration: 0.03 }, 0.77)
          .to(".journey-pin-fill", { fill: STATUS_CONFIG.SELESAI.color, duration: 0.03 }, 0.79)
          .fromTo(".journey-ring", { scale: 0, autoAlpha: 0.55, transformOrigin: "50% 50%" }, { scale: 1, autoAlpha: 0, duration: 0.14, ease: "power2.out" }, 0.79)
          .to(".journey-badge-1", { autoAlpha: 0, duration: 0.02 }, 0.79)
          .fromTo(".journey-badge-2", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.02 }, 0.79)
          .from(".journey-check", { strokeDashoffset: 1, duration: 0.05 }, 0.8)
          .from(".journey-note", { autoAlpha: 0, y: 8, duration: 0.05 }, 0.82)
          .set({}, {}, 1);

        return () => {
          if (countRef.current) countRef.current.textContent = String(DUKUNGAN);
        };
      }
    );

    return () => mm.revert();
  }, []);

  return (
    <section id="cara-kerja" ref={rootRef} className="relative">
      {/* Panggung selayar penuh: menempel sementara langkah lewat di atasnya */}
      <div className="city-stage sticky top-0 h-[100svh] overflow-hidden bg-[#e8eeea]" aria-hidden="true">
        {/* 66,7% = posisi pin. Di ponsel peta digeser supaya pin jatuh di tengah layar. */}
        <svg
          viewBox="0 0 1200 750"
          className="absolute max-w-none aspect-[8/5] top-1/2 -translate-y-1/2 h-full left-1/2 -translate-x-[66.7%] lg:h-auto lg:w-[max(100vw,160svh)] lg:left-auto lg:right-0 lg:translate-x-0"
        >
          <g className="journey-map">
            <CityMap mode="siang">
              {/* pathLength=1 membuat panjang garis selalu 0..1 */}
              <path
                className="journey-route"
                d="M1100 610H960V480H800V372"
                fill="none" stroke={BIRU} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"
                pathLength={1} strokeDasharray={1}
              />
              <circle cx="1100" cy="610" r="10" fill="#fff" stroke={BIRU} strokeWidth="5" />
              <g className="journey-truck" transform="translate(800 408) rotate(270)">
                <rect x="-17" y="-9" width="34" height="18" rx="3" fill="#2a3439" />
                <rect x="-15" y="-7" width="19" height="14" rx="1.5" fill="#f59e0b" />
                <rect x="8" y="-6" width="5" height="12" rx="1.5" fill="#cfe3ea" />
              </g>
            </CityMap>

            <g transform={`translate(${PX} ${PY})`}>
              <circle className="journey-ring" r="230" fill={STATUS_CONFIG.SELESAI.color} opacity="0" />
              {SUPPORTERS.map(([x, y]) => (
                <path key={`${x}${y}`} className="journey-link" d={`M${x} ${y}Q${x / 2 + y / 8} ${y / 2 - 20} 0 0`} fill="none" stroke="#426464" strokeWidth="2.5" pathLength={1} strokeDasharray={1} />
              ))}
              {SUPPORTERS.map(([x, y]) => (
                <g key={`${x}${y}`} transform={`translate(${x} ${y})`}>
                  <g className="journey-supporter">
                    <circle r="17" fill="#426464" stroke="#fff" strokeWidth="3" />
                    <ThumbsUp x={-8} y={-8.5} width={16} height={16} color="#fff" strokeWidth={2.2} />
                  </g>
                </g>
              ))}
              <g className="journey-pin">
                <path className="journey-pin-fill" d={PIN_PATH} fill={STATUS_CONFIG.SELESAI.color} stroke="#fff" strokeWidth="4" />
                <path className="journey-check" d="M-11 -47-3 -39 12 -55" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} />
              </g>
              <g className="journey-photo invisible">
                <path d="M-100-168H100a8 8 0 0 1 8 8V-16a8 8 0 0 1-8 8H12L0 4-12-8H-100a8 8 0 0 1-8-8V-160a8 8 0 0 1 8-8Z" fill="#fff" />
                <image href={FOTO} x="-102" y="-162" width="204" height="148" preserveAspectRatio="xMidYMid slice" />
              </g>
            </g>
          </g>
        </svg>

        <div className="absolute left-4 right-4 top-4 lg:left-auto lg:right-8 lg:top-auto lg:bottom-8 lg:w-96 flex flex-col lg:flex-col-reverse gap-3">
          <div className="bg-surface-container-lowest rounded-2xl shadow-[0_12px_40px_rgba(42,52,57,0.16)] p-4 lg:p-5">
            <div className="flex items-center justify-between">
              <div className="grid [&>*]:[grid-area:1/1] justify-items-start">
                <div className="journey-badge-0 invisible"><StatusBadge status="MENUNGGU" /></div>
                <div className="journey-badge-1 invisible"><StatusBadge status="DIPROSES" /></div>
                <div className="journey-badge-2"><StatusBadge status="SELESAI" /></div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-base font-semibold text-primary tabular-nums">
                <ThumbsUp className="w-4 h-4" strokeWidth={2} />
                <span ref={countRef}>{DUKUNGAN}</span>
              </span>
            </div>
            <p className="mt-2 text-base font-semibold text-on-surface leading-snug">
              Aspal retak di Jl. Soekarno-Hatta
            </p>
            <p className="journey-note mt-1 text-sm text-tertiary">Catatan: aspal sudah ditambal.</p>
          </div>
          <div className="journey-toast invisible flex items-center gap-3 bg-on-surface text-white rounded-2xl p-3.5 shadow-[0_12px_40px_rgba(42,52,57,0.2)]">
            <Bell className="w-5 h-5 shrink-0" strokeWidth={2} />
            <p className="text-sm font-semibold">Laporan Anda sedang diproses</p>
          </div>
        </div>
      </div>

      <div className="relative -mt-[100svh] max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pointer-events-none">
        <div className="min-h-[100svh] flex items-end lg:items-center pb-10 lg:pb-0">
          <h2 className="pointer-events-auto bg-primary text-white rounded-3xl p-7 sm:p-10 font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-[-0.02em] max-w-[34rem] text-balance shadow-[0_20px_60px_rgba(42,52,57,0.25)]">
            Ikuti satu laporan sampai selesai
          </h2>
        </div>
        <ol className="journey-steps">
          {STEPS.map((step, i) => (
            <li key={step.title} className="min-h-[100svh] flex items-end lg:items-center pb-10 lg:pb-0">
              <div className="pointer-events-auto w-full lg:w-[27rem] bg-surface-container-lowest rounded-3xl p-6 sm:p-9 shadow-[0_20px_60px_rgba(42,52,57,0.16)]">
                <h3 className="font-display text-2xl sm:text-4xl font-bold text-on-surface tracking-tight text-balance">
                  {i + 1}. {step.title}
                </h3>
                <p className="mt-3 text-base sm:text-lg text-muted-foreground leading-relaxed">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

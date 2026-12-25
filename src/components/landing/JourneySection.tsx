"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ThumbsUp } from "lucide-react";
import StatusBadge from "@/components/ui/Badge";
import { STATUS_CONFIG } from "@/types/laporan";

const FOTO =
  "https://images.unsplash.com/photo-1635068741358-ab1b9813623f?auto=format&fit=crop&q=75&w=700";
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

const SUPPORTERS = [
  [150, 250], [205, 395], [330, 235], [372, 350], [285, 440], [118, 345],
];

const PIN_PATH = "M0 0C0 0 27 -28 27 -47A27 27 0 0 0 -27 -47C-27 -28 0 0 0 0Z";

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

        gsap.set(".journey-photo", { autoAlpha: 1 });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: ".journey-steps",
            start: `top ${line}`,
            end: `bottom ${line}`,
            scrub: 0.5,
          },
        });

        // 1 → 2: foto mengecil menjadi pin
        tl.to(".journey-photo", { scale: 0.06, borderRadius: "50%", duration: 0.1 }, 0.15)
          .to(".journey-photo", { autoAlpha: 0, duration: 0.02 }, 0.24)
          .from(".journey-pin", { scale: 0, transformOrigin: "50% 100%", duration: 0.04 }, 0.24)
          // 2: dukungan
          .from(".journey-supporter", { scale: 0, transformOrigin: "50% 50%", stagger: 0.014, duration: 0.04 }, 0.27)
          .to(count, { value: DUKUNGAN, duration: 0.12, onUpdate: renderCount }, 0.27)
          // 3: diproses, rute tergambar
          .from(".journey-route", { strokeDashoffset: 1, duration: 0.2 }, 0.52)
          .fromTo(".journey-pin-fill", { fill: STATUS_CONFIG.MENUNGGU.color }, { fill: STATUS_CONFIG.DIPROSES.color, duration: 0.03, immediateRender: true }, 0.52)
          .fromTo(".journey-badge-0", { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.02 }, 0.52)
          .fromTo(".journey-badge-1", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.02 }, 0.52)
          // 4: selesai
          .to(".journey-pin-fill", { fill: STATUS_CONFIG.SELESAI.color, duration: 0.03 }, 0.78)
          .to(".journey-badge-1", { autoAlpha: 0, duration: 0.02 }, 0.78)
          .fromTo(".journey-badge-2", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.02 }, 0.78)
          .from(".journey-check", { strokeDashoffset: 1, duration: 0.06 }, 0.8)
          .from(".journey-note", { autoAlpha: 0, y: 8, duration: 0.05 }, 0.82)
          .set({}, {}, 1);

        if (desktop) {
          tl.from(".journey-map", { scale: 1.25, transformOrigin: "50% 60%", duration: 0.45 }, 0.3);
        }

        return () => {
          if (countRef.current) countRef.current.textContent = String(DUKUNGAN);
        };
      }
    );

    return () => mm.revert();
  }, []);

  return (
    <section id="cara-kerja" ref={rootRef} className="bg-surface scroll-mt-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 lg:pt-32">
        <h2 className="font-display text-4xl sm:text-5xl font-extrabold text-on-surface tracking-[-0.02em] max-w-2xl text-balance">
          Ikuti satu laporan sampai selesai
        </h2>

        <div className="mt-10 lg:mt-0 lg:grid lg:grid-cols-12 lg:gap-16">
          {/* Panggung: menempel sementara langkah lewat */}
          <div className="sticky top-0 z-10 bg-surface pt-3 pb-4 lg:bg-transparent lg:col-span-7 lg:order-2 lg:top-8 lg:h-[calc(100svh-4rem)] lg:py-8 lg:self-start">
            <div className="relative h-[46svh] lg:h-full rounded-3xl overflow-hidden bg-[#e4ebe8]" aria-hidden="true">
              <svg viewBox="0 0 480 600" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full">
                <g className="journey-map">
                  <rect x="-120" y="-120" width="720" height="840" fill="#e4ebe8" />
                  <path d="M-120 90 60 60 130 170 40 250-120 230ZM340 470 470 430 600 480 600 720 380 720Z" fill="#c9dcd0" />
                  <path d="M-120 520C20 470 60 560 170 520S330 560 420 390 520 180 600 150" fill="none" stroke="#bcd3dc" strokeWidth="22" />
                  <g fill="none" stroke="#fff" strokeLinecap="round">
                    <path d="M-120 330 600 290M240-120 250 720M-120 150 600 90M-120 450 600 500" strokeWidth="16" />
                    <path d="M80-120 100 720M410-120 400 720M-120 240 600 190M-120 390 600 400M165-120 175 720M325-120 330 720" strokeWidth="7" />
                    <path d="M-120 620 600-40" strokeWidth="12" />
                  </g>
                  {/* pathLength=1 membuat panjang garis selalu 0..1 */}
                  <path
                    className="journey-route"
                    d="M400 555 401 486 247 474 245 310"
                    fill="none"
                    stroke={STATUS_CONFIG.DIPROSES.color}
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    pathLength={1}
                    strokeDasharray={1}
                  />
                  <circle cx="400" cy="555" r="9" fill="#fff" stroke={STATUS_CONFIG.DIPROSES.color} strokeWidth="5" />
                  {SUPPORTERS.map(([cx, cy]) => (
                    <circle key={`${cx}-${cy}`} className="journey-supporter" cx={cx} cy={cy} r="8" fill="#426464" stroke="#fff" strokeWidth="3" />
                  ))}
                  <g transform="translate(245 310)">
                    <g className="journey-pin">
                      <path className="journey-pin-fill" d={PIN_PATH} fill={STATUS_CONFIG.SELESAI.color} stroke="#fff" strokeWidth="4" />
                      <path className="journey-check" d="M-11 -47-3 -39 12 -55" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} />
                    </g>
                  </g>
                </g>
              </svg>

              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={FOTO}
                alt=""
                loading="lazy"
                className="journey-photo invisible absolute left-1/2 top-[44%] w-[56%] max-w-[340px] aspect-[4/3] -translate-x-1/2 -translate-y-1/2 object-cover rounded-2xl border-4 border-white shadow-ambient"
              />

              <div className="absolute left-3 right-3 bottom-3 sm:left-5 sm:right-auto sm:bottom-5 sm:w-80 bg-surface-container-lowest rounded-2xl shadow-ambient p-3.5 sm:p-4">
                <div className="flex items-center justify-between">
                  <div className="grid [&>*]:[grid-area:1/1] justify-items-start">
                    <div className="journey-badge-0 invisible"><StatusBadge status="MENUNGGU" /></div>
                    <div className="journey-badge-1 invisible"><StatusBadge status="DIPROSES" /></div>
                    <div className="journey-badge-2"><StatusBadge status="SELESAI" /></div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary tabular-nums">
                    <ThumbsUp className="w-4 h-4" strokeWidth={2} />
                    <span ref={countRef}>{DUKUNGAN}</span>
                  </span>
                </div>
                <p className="mt-2 text-sm font-semibold text-on-surface leading-snug">
                  Aspal retak di Jl. Soekarno-Hatta
                </p>
                <p className="journey-note mt-1 text-xs text-tertiary">Catatan: aspal sudah ditambal.</p>
              </div>
            </div>
          </div>

          <ol className="journey-steps lg:col-span-5 lg:order-1">
            {STEPS.map((step, i) => (
              <li key={step.title} className="min-h-[54svh] lg:min-h-[90svh] flex flex-col justify-center py-8">
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-on-surface tracking-tight text-balance">
                  {i + 1}. {step.title}
                </h3>
                <p className="mt-3 text-base sm:text-lg text-muted-foreground leading-relaxed max-w-md">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

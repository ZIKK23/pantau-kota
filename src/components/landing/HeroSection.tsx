import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ThumbsUp } from "lucide-react";
import StatusBadge from "@/components/ui/Badge";
import MapPinShape from "@/components/landing/MapPinShape";
import { STATUS_CONFIG } from "@/types/laporan";

const PINS = [
  { status: "DIPROSES", position: "left-[16%] bottom-[24%]", size: "w-8 sm:w-10", delay: "0.25s" },
  { status: "SELESAI", position: "left-[44%] bottom-[13%] hidden sm:block", size: "w-10", delay: "0.4s" },
  { status: "MENUNGGU", position: "right-[19%] bottom-[30%] sm:right-[24%] sm:bottom-[27%]", size: "w-10 sm:w-14", delay: "0.55s" },
] as const;

export default function HeroSection() {
  return (
    <section className="relative min-h-[100svh] overflow-hidden bg-[#dfe6ee]">
      <Image
        src="https://images.unsplash.com/photo-1716258967927-f733fb9141d6?auto=format&fit=crop&q=80&w=2400"
        alt="Pemandangan Kota Bandung saat pagi"
        fill
        priority
        sizes="100vw"
        className="object-cover object-bottom lg:!h-[122%] lg:object-top"
      />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 sm:pt-36">
        <h1 className="font-display text-[2.6rem] sm:text-6xl lg:text-7xl font-extrabold text-on-surface leading-[1.05] tracking-[-0.02em] max-w-3xl text-balance">
          Lihat masalah di kota? Laporkan.
        </h1>
        <p className="mt-5 text-lg sm:text-xl text-on-surface max-w-xl leading-relaxed">
          Kirim foto dan lokasinya, kumpulkan dukungan warga, lalu pantau
          sampai perbaikannya selesai.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dim text-white font-semibold px-6 py-3.5 rounded-xl transition-colors"
          >
            Laporkan Masalah
            <ArrowRight className="w-4 h-4" strokeWidth={2} />
          </Link>
          <a
            href="#cara-kerja"
            className="inline-flex items-center bg-surface-container-lowest hover:bg-surface-container-low text-on-surface font-semibold px-6 py-3.5 rounded-xl transition-colors"
          >
            Lihat Cara Kerjanya
          </a>
        </div>
      </div>

      {/* Pin laporan jatuh ke foto kota */}
      <div className="absolute inset-0" aria-hidden="true">
        {PINS.map((pin) => (
          <div
            key={pin.status}
            className={`landing-pin absolute ${pin.position} ${pin.size}`}
            style={{ animationDelay: pin.delay }}
          >
            <MapPinShape color={STATUS_CONFIG[pin.status].color} />
          </div>
        ))}
        <div
          className="landing-card absolute right-4 bottom-6 sm:right-[8%] sm:bottom-[8%] w-64 bg-surface-container-lowest rounded-2xl shadow-ambient p-4"
          style={{ animationDelay: "0.95s" }}
        >
          <div className="flex items-center justify-between">
            <StatusBadge status="MENUNGGU" />
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
              <ThumbsUp className="w-3.5 h-3.5" strokeWidth={2} />
              24
            </span>
          </div>
          <p className="mt-2.5 text-sm font-semibold text-on-surface leading-snug">
            Aspal retak di Jl. Soekarno-Hatta
          </p>
          <p className="mt-1 text-xs text-muted-foreground">Contoh laporan</p>
        </div>
      </div>
    </section>
  );
}

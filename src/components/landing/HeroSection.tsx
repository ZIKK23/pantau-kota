import Link from "next/link";
import { ArrowRight } from "lucide-react";
import DemoButton from "@/components/landing/DemoButton";
import HeroCity from "@/components/landing/HeroCity";
import HeroReports from "@/components/landing/HeroReports";

export default function HeroSection() {
  return (
    <section className="hero city-stage relative min-h-[100svh] flex flex-col overflow-hidden bg-gradient-to-b from-[#c4dfec] via-[#e6eef0] to-[#fbe5cb]">
      <div className="absolute inset-x-0 bottom-0 h-32 bg-[#2c5546] lg:hidden" />
      <HeroCity />

      <div className="hero-copy relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-36">
        <h1 className="font-display text-[min(2.6rem,11.2vw)] sm:text-6xl lg:text-7xl font-extrabold text-on-surface leading-[1.05] tracking-[-0.02em] max-w-3xl">
          {["Lihat masalah di", "kota? Laporkan."].map((line, i) => (
            <span key={line} className="block overflow-hidden pb-[0.12em] -mb-[0.12em]">
              <span className="hero-line block" style={{ animationDelay: `${i * 0.09}s` }}>
                {line}{" "}
              </span>
            </span>
          ))}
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
          <DemoButton />
          <a
            href="#cara-kerja"
            className="inline-flex items-center bg-surface-container-lowest hover:bg-surface-container-low text-on-surface font-semibold px-5 sm:px-6 py-3.5 rounded-xl transition-colors"
          >
            Cara Kerja
          </a>
        </div>
      </div>

      <HeroReports />
    </section>
  );
}

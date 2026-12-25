import Link from "next/link";
import { ArrowRight } from "lucide-react";
import CityMap, { onMap } from "@/components/landing/CityMap";
import DemoButton from "@/components/landing/DemoButton";
import MapPinShape from "@/components/landing/MapPinShape";
import { STATUS_CONFIG } from "@/types/laporan";

const PINS = [
  [800, 120, "MENUNGGU"], [800, 480, "DIPROSES"], [960, 120, "SELESAI"], [960, 610, "MENUNGGU"],
  [1100, 360, "SELESAI"], [500, 610, "SELESAI"], [1100, 0, "DIPROSES"],
] as const;

export default function LandingFooter() {
  return (
    <footer className="city-stage relative overflow-hidden bg-primary text-white min-h-[92svh] flex flex-col">
      <div className="absolute inset-0" aria-hidden="true">
        <svg viewBox="0 0 1200 750" preserveAspectRatio="xMaxYMid slice" className="absolute inset-0 w-full h-full">
          <CityMap mode="malam" />
        </svg>
        <div className="absolute inset-0 bg-gradient-to-b lg:bg-gradient-to-r from-primary via-primary/60 to-primary/0" />
        <svg viewBox="0 0 1200 750" preserveAspectRatio="xMaxYMid slice" className="absolute inset-0 w-full h-full">
          {PINS.map(([x, y, status]) => {
            const [px, py] = onMap(x, y);
            return (
              <g key={`${x}-${y}`} className={y < 480 ? "hidden lg:block" : y < 600 ? "hidden sm:block" : undefined} transform={`translate(${px} ${py})`}>
                <ellipse className="footer-ring" rx="30" ry="30" fill={STATUS_CONFIG[status].color} opacity="0.35" />
                <svg x="-17" y="-44" width="34" height="44" viewBox="0 0 40 52" overflow="visible" className="footer-pin">
                  <MapPinShape color={STATUS_CONFIG[status].color} />
                </svg>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="relative w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 lg:pt-0 pb-8 flex-1 flex flex-col">
        <div className="lg:my-auto">
          <h2 className="font-display text-[min(3rem,12vw)] leading-[1.05] sm:text-7xl font-extrabold tracking-[-0.02em] max-w-2xl text-balance">
            Ada yang rusak di jalan Anda?
          </h2>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <DemoButton
              className="inline-flex items-center gap-2 bg-white text-primary hover:bg-surface-container-low font-semibold px-6 py-3.5 rounded-xl transition-colors"
            >
              Coba Demo
              <ArrowRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            </DemoButton>
            <Link href="/login" className="font-semibold underline underline-offset-4 decoration-white/50 hover:decoration-white">
              Masuk
            </Link>
          </div>
        </div>
        <p className="mt-auto pt-16 text-sm">© 2026 PantauKota</p>
      </div>
    </footer>
  );
}

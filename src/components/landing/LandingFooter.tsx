import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function LandingFooter() {
  return (
    <footer className="bg-primary text-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 lg:pt-32 pb-8">
        <h2 className="font-display text-4xl sm:text-6xl font-extrabold tracking-[-0.02em] max-w-2xl text-balance">
          Ada yang rusak di jalan Anda?
        </h2>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 bg-white text-primary hover:bg-surface-container-low font-semibold px-6 py-3.5 rounded-xl transition-colors"
          >
            Buat Laporan Pertama
            <ArrowRight className="w-4 h-4" strokeWidth={2} />
          </Link>
          <Link href="/login" className="font-semibold underline underline-offset-4 decoration-white/50 hover:decoration-white">
            Sudah punya akun? Masuk
          </Link>
        </div>
        <p className="mt-24 text-sm text-white/85">© 2026 PantauKota</p>
      </div>
    </footer>
  );
}

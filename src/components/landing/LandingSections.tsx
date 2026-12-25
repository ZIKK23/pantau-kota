import Image from "next/image";
import { ArrowUpWideNarrow, ClipboardCheck, MapPinned, PieChart, Smartphone, ThumbsUp, type LucideIcon } from "lucide-react";
import MapPinShape from "@/components/landing/MapPinShape";
import { STATUS_CONFIG } from "@/types/laporan";
// Impor statis: nama file ikut isi, jadi cache lama tidak tersaji
import appAdmin from "../../../public/images/app-admin.webp";
import appWarga from "../../../public/images/app-warga.webp";

function FeatureList({ title, items }: { title: string; items: [LucideIcon, string][] }) {
  return (
    <div>
      <h3 className="font-display text-2xl sm:text-3xl font-bold text-primary tracking-tight">{title}</h3>
      <ul className="mt-6 grid grid-cols-3 gap-4">
        {items.map(([Icon, label]) => (
          <li key={label}>
            <Icon className="w-9 h-9 sm:w-11 sm:h-11 text-primary" strokeWidth={1.75} aria-hidden="true" />
            <p className="mt-3 text-sm sm:text-base font-semibold text-on-surface leading-snug text-balance">{label}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SidesSection() {
  return (
    <section id="fitur" className="bg-surface-container-high overflow-hidden scroll-mt-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
        <h2 className="font-display text-4xl sm:text-6xl font-extrabold text-on-surface tracking-[-0.02em] max-w-3xl text-balance">
          Warga dan admin melihat data yang sama
        </h2>

        <div className="sides-stage relative mt-12 lg:mt-16 pb-[20%] sm:pb-16 [perspective:1600px]">
          <Image
            src={appAdmin}
            alt="Dashboard admin: jumlah laporan, sebaran status, dan laporan per kategori"
            sizes="(min-width: 1024px) 1000px, 92vw"
            className="sides-admin w-[92%] ml-auto h-auto rounded-lg sm:rounded-2xl shadow-[0_30px_80px_rgba(42,52,57,0.18)]"
          />
          <Image
            src={appWarga}
            alt="Halaman beranda warga di ponsel: ringkasan status dan daftar laporan"
            sizes="(min-width: 640px) 260px, 30vw"
            className="sides-phone absolute left-0 bottom-0 w-[30%] sm:w-[23%] h-auto rounded-2xl sm:rounded-[2.1rem] border-4 sm:border-[7px] border-on-surface shadow-[0_30px_60px_rgba(42,52,57,0.28)]"
          />
          {/* Laporan baru terbang dari ponsel warga ke dashboard admin */}
          <div className="sides-report invisible absolute left-[12%] bottom-[34%] flex items-center gap-1.5 sm:gap-2 bg-surface-container-lowest rounded-full pl-1.5 pr-3 py-1 sm:pl-2 sm:pr-4 sm:py-2 shadow-[0_12px_30px_rgba(42,52,57,0.25)]" aria-hidden="true">
            <span className="w-4 sm:w-5"><MapPinShape color={STATUS_CONFIG.MENUNGGU.color} /></span>
            <span className="text-xs sm:text-sm font-semibold text-on-surface whitespace-nowrap">Laporan baru</span>
          </div>
        </div>

        <div className="mt-16 lg:mt-20 grid gap-14 md:grid-cols-2 md:gap-16">
          <FeatureList
            title="Untuk warga"
            items={[
              [MapPinned, "Peta laporan"],
              [ThumbsUp, "Dukungan warga"],
              [Smartphone, "Pasang di ponsel"],
            ]}
          />
          <FeatureList
            title="Untuk admin kota"
            items={[
              [ArrowUpWideNarrow, "Prioritas otomatis"],
              [PieChart, "Ringkasan data"],
              [ClipboardCheck, "Riwayat penanganan"],
            ]}
          />
        </div>
      </div>
    </section>
  );
}

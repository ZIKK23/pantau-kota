import Image from "next/image";
import MapPinShape from "@/components/landing/MapPinShape";
import { STATUS_CONFIG } from "@/types/laporan";

function FeatureList({ title, items }: { title: string; items: [string, string][] }) {
  return (
    <div>
      <h3 className="font-display text-3xl font-bold text-primary tracking-tight">{title}</h3>
      <dl className="mt-6 space-y-6">
        {items.map(([term, detail]) => (
          <div key={term}>
            <dt className="text-lg font-semibold text-on-surface">{term}</dt>
            <dd className="mt-1 text-muted-foreground leading-relaxed max-w-md">{detail}</dd>
          </div>
        ))}
      </dl>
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

        <div className="sides-stage relative mt-12 lg:mt-16 pb-24 sm:pb-16 [perspective:1600px]">
          <Image
            src="/images/app-admin.webp"
            alt="Dashboard admin: jumlah laporan, sebaran status, dan laporan per kategori"
            width={1920}
            height={1290}
            sizes="(min-width: 1024px) 1000px, 135vw"
            className="sides-admin ml-[14%] w-[135%] sm:w-[92%] sm:ml-auto max-w-none h-auto rounded-2xl shadow-[0_30px_80px_rgba(42,52,57,0.18)]"
          />
          <Image
            src="/images/app-warga.webp"
            alt="Halaman beranda warga di ponsel: ringkasan status dan daftar laporan"
            width={780}
            height={1620}
            sizes="(min-width: 640px) 260px, 45vw"
            className="sides-phone absolute left-0 bottom-0 w-[44%] sm:w-[23%] h-auto rounded-[1.5rem] sm:rounded-[2.1rem] border-[5px] sm:border-[7px] border-on-surface shadow-[0_30px_60px_rgba(42,52,57,0.28)]"
          />
          {/* Laporan baru terbang dari ponsel warga ke dashboard admin */}
          <div className="sides-report invisible absolute left-[12%] bottom-[34%] flex items-center gap-2 bg-surface-container-lowest rounded-full pl-2 pr-4 py-2 shadow-[0_12px_30px_rgba(42,52,57,0.25)]" aria-hidden="true">
            <span className="w-5"><MapPinShape color={STATUS_CONFIG.MENUNGGU.color} /></span>
            <span className="text-sm font-semibold text-on-surface whitespace-nowrap">Laporan baru</span>
          </div>
        </div>

        <div className="mt-16 lg:mt-20 grid gap-14 md:grid-cols-2 md:gap-16">
          <FeatureList
            title="Untuk warga"
            items={[
              ["Peta laporan", "Lihat masalah di sekitar Anda, saring menurut status atau kategori."],
              ["Dukungan dan komentar", "Perkuat laporan yang sudah ada tanpa membuat laporan baru."],
              ["Pasang di ponsel", "Buka langsung dari layar utama seperti aplikasi biasa."],
            ]}
          />
          <FeatureList
            title="Untuk admin kota"
            items={[
              ["Prioritas otomatis", "Skor dihitung dari jumlah dukungan dan umur laporan."],
              ["Ringkasan data", "Status, kategori terbanyak, dan tren 30 hari dalam satu halaman."],
              ["Riwayat yang jelas", "Setiap laporan selesai menyimpan catatan penanganannya."],
            ]}
          />
        </div>
      </div>
    </section>
  );
}

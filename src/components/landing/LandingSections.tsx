import Image from "next/image";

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
    <section id="fitur" className="bg-surface-container-low scroll-mt-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
        <h2 className="font-display text-4xl sm:text-5xl font-extrabold text-on-surface tracking-[-0.02em] max-w-2xl text-balance">
          Warga dan admin melihat data yang sama
        </h2>

        <div className="mt-14 grid gap-12 md:grid-cols-2 md:items-center md:gap-16">
          <FeatureList
            title="Untuk warga"
            items={[
              ["Peta laporan", "Lihat masalah di sekitar Anda, saring menurut status atau kategori."],
              ["Dukungan dan komentar", "Perkuat laporan yang sudah ada tanpa membuat laporan baru."],
              ["Pasang di ponsel", "Buka langsung dari layar utama seperti aplikasi biasa."],
            ]}
          />
          <Image
            src="/images/app-warga.webp"
            alt="Halaman beranda warga di ponsel: ringkasan status dan daftar laporan"
            width={780}
            height={1620}
            sizes="300px"
            className="mx-auto w-[260px] sm:w-[300px] h-auto rounded-[2.25rem] border-[7px] border-on-surface shadow-ambient"
          />
        </div>

        <div className="mt-24 lg:mt-32 grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
          <Image
            src="/images/app-admin.webp"
            alt="Dashboard admin: jumlah laporan, sebaran status, dan laporan per kategori"
            width={1920}
            height={1290}
            sizes="(min-width: 1024px) 700px, 100vw"
            className="order-2 lg:order-1 lg:col-span-8 w-full h-auto rounded-2xl shadow-ambient"
          />
          <div className="order-1 lg:order-2 lg:col-span-4">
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
      </div>
    </section>
  );
}

import Image from "next/image";
import { MapPin } from "lucide-react";

const ROWS = [
  [
    ["Jalan Rusak", "1793626601469-fb9a21017d36"],
    ["Sampah Menumpuk", "1796408883024-2c4f81f81221"],
    ["Saluran Air Tersumbat", "1789018944652-ff9d5583e173"],
    ["Pohon Tumbang", "1767416129512-2012f3156f5b"],
    ["Jalan Rusak", "1742036953114-86479b041e81"],
  ],
  [
    ["Lampu Jalan Mati", "1782821826858-9cf8296f3ca2"],
    ["Fasilitas Umum Rusak", "1779179015285-120aaa822b1b"],
    ["Sampah Menumpuk", "1762187547870-83fbeef1afcf"],
    ["Fasilitas Umum Rusak", "1670219286484-179d3dd3d047"],
    ["Jalan Rusak", "1741996950906-5faf36413669"],
  ],
] as const;

export default function PhotoWall() {
  return (
    <section className="photo-wall bg-on-surface text-white overflow-hidden py-20 lg:py-28">
      <h2 className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 font-display text-4xl sm:text-6xl font-extrabold tracking-[-0.02em] text-balance">
        Jalan berlubang, lampu mati, sampah menumpuk. Semua bisa dilaporkan.
      </h2>
      <div className="mt-12 lg:mt-16 space-y-4 sm:space-y-5">
        {ROWS.map((row, r) => (
          <ul key={r} className={`photo-row-${r} flex gap-4 sm:gap-5 w-max ${r ? "-ml-[60vw] sm:-ml-[24vw]" : "ml-4 sm:ml-8"}`}>
            {row.map(([label, foto]) => (
              <li key={foto} className="group relative w-[68vw] sm:w-[max(25rem,30vw)] aspect-[4/3] rounded-2xl overflow-hidden">
                <Image
                  src={`https://images.unsplash.com/photo-${foto}?auto=format&fit=crop&q=70&w=800&h=600`}
                  alt={`Contoh foto: ${label.toLowerCase()}`}
                  fill
                  sizes="(min-width: 1334px) 30vw, (min-width: 640px) 400px, 68vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <span className="absolute left-3 bottom-3 inline-flex items-center gap-1.5 bg-surface-container-lowest text-on-surface text-sm font-semibold rounded-full pl-2.5 pr-3.5 py-1.5">
                  <MapPin className="w-4 h-4 text-primary" strokeWidth={2} />
                  {label}
                </span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}

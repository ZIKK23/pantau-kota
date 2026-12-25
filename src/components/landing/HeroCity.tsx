// Ilustrasi Bandung (viewBox 1600×900). Isi penting ada di x 600–1000,
// yaitu bagian yang tetap terlihat di ponsel. Acaknya memakai seed tetap
// supaya hasil di server dan browser sama persis.
let seed = 11;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const box = (x: number, y: number, w: number, h: number) =>
  `M${Math.round(x)} ${Math.round(y)}h${Math.round(w)}v${Math.round(h)}h${-Math.round(w)}z`;

const farCity = (() => {
  let d = "";
  for (let x = -40; x < 1640; ) {
    const w = 26 + rnd() * 44;
    const h = 24 + rnd() * rnd() * 130;
    d += box(x, 640 - h, w + 1, h + 60);
    x += w;
  }
  return d;
})();

const midCity = (() => {
  const walls = ["", "", ""];
  const sides = ["", "", ""];
  let windows = "";
  const lit: [number, number][] = [];
  for (let x = -30; x < 1630; ) {
    const w = 58 + rnd() * 52;
    // Lebih rendah di belakang Gedung Sate supaya siluetnya terbaca
    const center = x > 540 && x < 1020;
    const h = center ? 60 + rnd() * 50 : 90 + rnd() * 190;
    const top = 760 - h;
    const tone = Math.floor(rnd() * 3);
    walls[tone] += box(x, top, w, h + 40);
    sides[tone] += box(x + w * 0.74, top, w * 0.26, h + 40);
    if (rnd() > 0.55) walls[tone] += box(x + w * 0.2, top - 14, w * 0.3, 15);
    if (!center && rnd() > 0.6) walls[tone] += box(x + w * 0.45, top - 44, 3, 45);
    for (let wy = top + 14; wy < 742; wy += 17) {
      for (let wx = x + 9; wx < x + w * 0.74 - 9; wx += 13) {
        if (rnd() > 0.93) lit.push([Math.round(wx), Math.round(wy)]);
        else windows += box(wx, wy, 6, 9);
      }
    }
    x += w + 4 + rnd() * 12;
  }
  return { walls, sides, windows, lit };
})();

const trees = (() => {
  let back = "";
  let front = "";
  const blob = (x: number, y: number, r: number) =>
    `M${Math.round(x - r)} ${Math.round(y)}a${Math.round(r)} ${Math.round(r)} 0 1 0 ${2 * Math.round(r)} 0a${Math.round(r)} ${Math.round(r)} 0 1 0 ${-2 * Math.round(r)} 0z`;
  for (let x = -20; x < 1640; x += 26 + rnd() * 26) back += blob(x, 772 + rnd() * 14, 18 + rnd() * 16);
  for (let x = -20; x < 1640; x += 40 + rnd() * 34) front += blob(x, 890 + rnd() * 16, 32 + rnd() * 24);
  return { back, front };
})();

const TONES = ["#5d8486", "#6f9595", "#4f7678"];
const SIDES = ["#507476", "#608585", "#446768"];

// [jalur y, arah, durasi, jeda, jenis]
const TRAFFIC: [number, 1 | -1, number, number, "angkot" | "mobil" | "bus"][] = [
  [826, 1, 24, -4, "angkot"], [826, 1, 24, -13, "mobil"], [826, 1, 24, -19, "bus"],
  [812, -1, 29, -7, "mobil"], [812, -1, 29, -16, "angkot"], [812, -1, 29, -24, "mobil"],
];

function Vehicle({ kind }: { kind: "angkot" | "mobil" | "bus" }) {
  const w = kind === "bus" ? 66 : kind === "angkot" ? 42 : 36;
  const color = { angkot: "#2f8f5b", mobil: "#f7f9fb", bus: "#3b82f6" }[kind];
  const h = kind === "mobil" ? 13 : 20;
  return (
    <>
      <rect x="0" y={-h - 3} width={w} height={h} rx="4" fill={color} />
      {kind === "mobil" && <path d="M7-15l5-8h13l6 8z" fill="#cfdde2" />}
      {kind !== "mobil" && <rect x="4" y={-h + 1} width={w - 8} height="7" rx="1.5" fill="#dff0f3" />}
      {kind === "angkot" && <rect x="0" y="-9" width={w} height="3" fill="#f7c948" />}
      <circle cx="9" cy="-3" r="4" fill="#22303a" />
      <circle cx={w - 9} cy="-3" r="4" fill="#22303a" />
    </>
  );
}

function GedungSate() {
  const arches = (y: number, xs: number[]) =>
    xs.map((x) => `M${x} ${y}v-15a5.5 5.5 0 0 1 11 0v15z`).join("");
  const wing = [-176, -157, -138, -119, -100, -81, 70, 89, 108, 127, 146, 165];
  return (
    <g transform="translate(800 742)">
      {/* sayap kiri dan kanan */}
      <rect x="-190" y="-78" width="380" height="98" fill="#f6eedd" />
      <rect x="-190" y="-42" width="380" height="4" fill="#dccfb4" />
      <path d="M-204-78l26-34H178l26 34z" fill="#b8654a" />
      <path d="M-204-78h408v5h-408z" fill="#96503a" />
      <path d={arches(-48, wing) + arches(-8, wing)} fill="#6f8d92" />
      {/* bangunan tengah */}
      <rect x="-58" y="-122" width="116" height="142" fill="#fbf5e8" />
      <path d="M-70-122l22-32H48l22 32z" fill="#c4704f" />
      <path d="M-70-122H70v5H-70z" fill="#96503a" />
      <path d={arches(-86, [-42, -24, -6, 12, 30])} fill="#6f8d92" />
      <path d="M-34 20v-48a14 14 0 0 1 28 0v48zM6 20v-48a14 14 0 0 1 28 0v48z" fill="#56757b" />
      <rect x="-58" y="-74" width="116" height="4" fill="#dccfb4" />
      {/* menara bertumpuk */}
      <rect x="-27" y="-186" width="54" height="34" fill="#fbf5e8" />
      <path d={arches(-160, [-20, -5.5, 9])} fill="#6f8d92" />
      <path d="M-38-186l14-20h48l14 20z" fill="#b8654a" />
      <rect x="-15" y="-220" width="30" height="15" fill="#fbf5e8" />
      <path d="M-24-220l12-17h24l12 17z" fill="#c4704f" />
      {/* tusuk sate */}
      <rect x="-1.5" y="-282" width="3" height="46" fill="#5b4636" />
      {[-242, -248.5, -255, -261.5, -268, -274.5].map((y) => (
        <circle key={y} cy={y} r="4" fill="#e0a43b" />
      ))}
    </g>
  );
}

const CLOUDS: [number, number, number, number, number][] = [
  // x, y, skala, durasi, jeda
  [0, 120, 1.1, 120, -20], [0, 235, 0.75, 95, -58], [0, 70, 0.6, 140, -100], [0, 330, 0.9, 110, -84],
];

/**
 * Di bawah lg kota tampil sebagai pita di atas kartu laporan supaya seluruh
 * pemandangannya masuk layar. Dipakai juga oleh lapisan pin di HeroReports.
 */
export const HERO_FRAME =
  "absolute left-1/2 -translate-x-1/2 max-w-none bottom-[7rem] w-[200vw] h-[112.5vw] sm:w-[140vw] sm:h-[78.75vw] lg:left-0 lg:translate-x-0 lg:bottom-0 lg:w-full lg:h-full";

/** Masalah di jalan yang ditunjuk pin. */
function StreetProblems() {
  return (
    <>
      {/* aspal berlubang */}
      <path d="M448 822l9-8 16-1 9-4 17 4 13 7-6 7-20 1-10 3-19-2z" fill="#2b363c" />
      <path d="M456 820l8-4 15 0 9-3 12 4-4 5-18 1-9 2z" fill="#1c2529" />
      <path d="M448 822l-16 4M512 820l17-5M480 832l-5 7" stroke="#2b363c" strokeWidth="2.5" fill="none" />
      {/* selokan tersumbat */}
      <path d="M628 830c4-9 24-12 50-12s54 3 58 12z" fill="#7fb4cc" />
      <path d="M646 829c6-5 18-6 30-6s28 1 34 6z" fill="#a5cfe0" />
      {[[660, 826], [674, 822], [686, 827], [699, 824], [668, 829]].map(([x, y]) => (
        <ellipse key={x} cx={x} cy={y} rx="5" ry="2.5" fill="#a0692f" transform={`rotate(${x % 60} ${x} ${y})`} />
      ))}
      {/* pohon tumbang */}
      <path d="M836 800l74-16 3 9-72 15z" fill="#7a5236" />
      <path d="M836 800l-13-10-1 9-9 2 8 4-4 8 12-2 9-1z" fill="#5f3f29" />
      <circle cx="922" cy="784" r="19" fill="#3f8a5c" />
      <circle cx="942" cy="792" r="15" fill="#4c9a69" />
      <circle cx="905" cy="789" r="12" fill="#4c9a69" />
      {/* lampu jalan yang sudah menyala lagi */}
      <circle cx="1046" cy="727" r="22" fill="#ffe08a" opacity="0.45" />
      <path d="M1068 802v-72a10 10 0 0 0-10-10h-10" fill="none" stroke="#dfe7ea" strokeWidth="4" />
      <path d="M1036 720h20l-3 8h-14z" fill="#ffd15c" />
    </>
  );
}

export default function HeroCity({ className = HERO_FRAME }: { className?: string }) {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" className={className} role="img" aria-label="Ilustrasi Kota Bandung: Gedung Sate, Jembatan Pasupati, dan Tangkuban Parahu">
      <g className="hero-layer" data-depth="0.35">
        <circle cx="960" cy="290" r="150" fill="#fff3d9" opacity="0.45" />
        <circle cx="960" cy="290" r="98" fill="#fff0cc" opacity="0.7" />
        <circle cx="960" cy="290" r="58" fill="#ffd98a" />
      </g>
      {CLOUDS.map(([x, y, scale, duration, delay], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${scale})`}>
          <path
            className="hero-cloud"
            style={{ animationDuration: `${duration}s`, animationDelay: `${delay}s` }}
            d="M20 60a24 24 0 0 1 6-47 36 36 0 0 1 66-9 28 28 0 0 1 46 16 20 20 0 0 1 4 40z"
            fill="#fff"
            opacity="0.85"
          />
        </g>
      ))}
      <g className="hero-layer" data-depth="0.28">
        <g className="hero-rise">
          {/* Tangkuban Parahu: puncak panjang seperti perahu terbalik */}
          <path d="M-60 660C180 610 330 500 470 452 560 424 640 440 760 436S960 412 1040 440C1200 500 1400 610 1660 650V900H-60Z" fill="#a8c5cf" />
          <path d="M-60 700C120 610 260 600 400 590S700 640 860 600 1200 520 1340 540 1560 620 1660 640V900H-60Z" fill="#8fb3b8" />
        </g>
      </g>
      <g className="hero-layer" data-depth="0.2">
        <path className="hero-rise" style={{ animationDelay: "0.08s" }} d={farCity} fill="#7fa5aa" />
      </g>
      <g className="hero-layer" data-depth="0.12">
        <g className="hero-rise" style={{ animationDelay: "0.16s" }}>
          {midCity.walls.map((d, i) => <path key={i} d={d} fill={TONES[i]} />)}
          {midCity.sides.map((d, i) => <path key={i} d={d} fill={SIDES[i]} />)}
          <path d={midCity.windows} fill="#a9c6c8" opacity="0.6" />
          {midCity.lit.map(([x, y], i) => (
            <rect key={i} className="hero-window" x={x} y={y} width="6" height="9" fill="#ffe2a0" style={{ animationDelay: `${-(i % 9) * 0.9}s` }} />
          ))}
        </g>
      </g>
      <g className="hero-layer" data-depth="0.06">
        <g className="hero-rise" style={{ animationDelay: "0.24s" }}>
          <path d={trees.back} fill="#4f8168" />
          <GedungSate />
          <rect x="-10" y="758" width="1620" height="150" fill="#3f6f5a" />
        </g>
      </g>
      <g className="hero-rise" style={{ animationDelay: "0.32s" }}>
        {/* Jembatan Pasupati */}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <path key={i} d={`M1236 ${560 + i * 14}L${1160 - (6 - i) * 44} 806M1236 ${560 + i * 14}L${1312 + (6 - i) * 44} 806`} stroke="#f3f6f7" strokeWidth="2.5" opacity="0.9" />
        ))}
        <path d="M1226 545h20l8 300h-36z" fill="#eef2f3" />
        <path d="M1238 545h8l8 300h-12z" fill="#cbd7da" />
        <rect x="-10" y="800" width="1620" height="32" fill="#4a5a62" />
        <path d="M-10 818H1610" stroke="#dfe7ea" strokeWidth="2" strokeDasharray="22 18" />
        <StreetProblems />
        {TRAFFIC.map(([y, dir, duration, delay, kind], i) => (
          <g key={i} transform={`translate(0 ${y})`}>
            <g className="hero-car" style={{ animationDuration: `${duration}s`, animationDelay: `${delay}s`, animationDirection: dir > 0 ? "normal" : "reverse" }}>
              <Vehicle kind={kind} />
            </g>
          </g>
        )).reverse()}
        <rect x="-10" y="831" width="1620" height="10" fill="#dbe4e7" />
        <path d="M-10 841h1620v12H-10z" fill="#9fb0b6" />
        {[60, 340, 620, 900, 1236, 1500].map((x) => (
          <path key={x} d={`M${x - 14} 853h28l-5 60h-18z`} fill="#8b9da4" />
        ))}
        <path d={trees.front} fill="#2c5546" />
      </g>
    </svg>
  );
}

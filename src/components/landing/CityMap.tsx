import type { ReactNode } from "react";

// Kota dari atas, digambar sekali saat modul dimuat. Acaknya memakai seed tetap
// supaya hasil di server dan browser sama persis.
const ROAD_X = [-260, -110, 40, 190, 340, 500, 660, 800, 960, 1100, 1250, 1400];
const ROAD_Y = [-250, -130, 0, 120, 240, 360, 480, 610, 730, 860, 1000];
const MAIN_X = [340, 800];
const MAIN_Y = [120, 610];
const TILT = -10;

/** Koordinat jalan → koordinat gambar, untuk pin yang harus tetap tegak. */
export function onMap(x: number, y: number): [number, number] {
  const a = (TILT * Math.PI) / 180;
  const dx = x - 600;
  const dy = y - 375;
  return [
    Math.round(600 + dx * Math.cos(a) - dy * Math.sin(a)),
    Math.round(375 + dx * Math.sin(a) + dy * Math.cos(a)),
  ];
}

const half = (main: number[], v: number) => (main.includes(v) ? 13 : 7);

const city = (() => {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const tones = ["", "", ""];
  let parks = "";
  let trees = "";
  const rect = (x: number, y: number, w: number, h: number) =>
    `M${Math.round(x)} ${Math.round(y)}h${Math.round(w)}v${Math.round(h)}h${-Math.round(w)}z`;
  const tree = (x: number, y: number, r: number) =>
    `M${Math.round(x - r)} ${Math.round(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;

  for (let i = 0; i < ROAD_X.length - 1; i++) {
    for (let j = 0; j < ROAD_Y.length - 1; j++) {
      const x0 = ROAD_X[i] + half(MAIN_X, ROAD_X[i]) + 6;
      const x1 = ROAD_X[i + 1] - half(MAIN_X, ROAD_X[i + 1]) - 6;
      const y0 = ROAD_Y[j] + half(MAIN_Y, ROAD_Y[j]) + 6;
      const y1 = ROAD_Y[j + 1] - half(MAIN_Y, ROAD_Y[j + 1]) - 6;
      if (rnd() < 0.16) {
        parks += rect(x0, y0, x1 - x0, y1 - y0);
        for (let t = 0; t < 9; t++) {
          trees += tree(x0 + 10 + rnd() * (x1 - x0 - 20), y0 + 10 + rnd() * (y1 - y0 - 20), 5 + Math.floor(rnd() * 5));
        }
        continue;
      }
      const cx = x0 + (x1 - x0) * (0.35 + rnd() * 0.3);
      const cy = y0 + (y1 - y0) * (0.35 + rnd() * 0.3);
      for (const [ax, bx] of [[x0, cx - 3], [cx + 3, x1]]) {
        for (const [ay, by] of [[y0, cy - 3], [cy + 3, y1]]) {
          tones[Math.floor(rnd() * 3)] += rect(ax, ay, bx - ax, by - ay);
        }
      }
    }
  }
  const lines = (main: boolean) =>
    ROAD_X.filter((x) => MAIN_X.includes(x) === main).map((x) => `M${x}-260V1010`).join("") +
    ROAD_Y.filter((y) => MAIN_Y.includes(y) === main).map((y) => `M-270 ${y}H1410`).join("");
  return { tones, parks, trees, roads: lines(false), mainRoads: lines(true) };
})();

// [sumbu, posisi jalan, arah, durasi, jeda]
const CARS: ["x" | "y", number, 1 | -1, number, number][] = [
  ["x", 126, 1, 26, -3], ["x", 114, -1, 31, -17], ["x", 616, 1, 29, -12], ["x", 604, -1, 24, -20],
  ["x", 363, 1, 38, -24], ["x", 477, -1, 41, -9], ["x", 733, 1, 36, -30], ["x", 3, -1, 40, -22],
  ["y", 806, -1, 23, -6], ["y", 794, 1, 27, -19], ["y", 346, -1, 25, -14], ["y", 334, 1, 22, -2],
  ["y", 1103, 1, 33, -11], ["y", 957, -1, 35, -26], ["y", 503, 1, 34, -8],
];

const PALETTE = {
  siang: {
    land: "#e8eeea", tones: ["#d5dfda", "#dde5e1", "#cbd7d2"], shadow: "#b7c6c0", park: "#c6decc",
    tree: "#9ec4a9", river: "#b3d1dd", road: "#ffffff", car: ["#426464", "#f59e0b", "#7b8d95"],
  },
  malam: {
    land: "#3a5959", tones: ["#456969", "#4a6f6f", "#406262"], shadow: "#304c4c", park: "#3a6856",
    tree: "#4a7f68", river: "#335863", road: "#527777", car: ["#ffe3a3", "#ffffff", "#ffd27a"],
  },
};

/** Isi SVG kota (viewBox 1200×750). `children` ikut miring bersama jalan. */
export default function CityMap({ mode, children }: { mode: keyof typeof PALETTE; children?: ReactNode }) {
  const c = PALETTE[mode];
  return (
    <g transform={`rotate(${TILT} 600 375)`}>
      <rect x="-300" y="-300" width="1800" height="1350" fill={c.land} />
      <path d={city.tones.join("")} fill={c.shadow} transform="translate(4 5)" />
      {city.tones.map((d, i) => (
        <path key={i} d={d} fill={c.tones[i]} />
      ))}
      <path d={city.parks} fill={c.park} />
      <path d={city.trees} fill={c.tree} />
      <path d="M-300 800C-60 640 120 850 330 690S560 470 720 545 980 760 1130 560 1290 150 1500 110" fill="none" stroke={c.river} strokeWidth="44" />
      <path d={city.roads} stroke={c.road} strokeWidth="13" />
      <path d={city.mainRoads} stroke={c.road} strokeWidth="26" />
      {CARS.map(([axis, pos, dir, duration, delay], i) => (
        <g key={i} transform={axis === "x" ? `translate(0 ${pos})` : `translate(${pos} 0) rotate(90)`}>
          <rect
            className="city-car"
            x="-8"
            y="-4"
            width="16"
            height="8"
            rx="3"
            fill={c.car[i % 3]}
            style={{ animationDuration: `${duration}s`, animationDelay: `${delay}s`, animationDirection: dir > 0 ? "normal" : "reverse" }}
          />
        </g>
      ))}
      {children}
    </g>
  );
}

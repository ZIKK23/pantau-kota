'use client';

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
} from 'recharts';
import { DynamicIcon } from '@/components/ui/DynamicIcon';

interface StatusDatum {
  name: string;
  value: number;
  color: string;
}

interface KategoriDatum {
  nama: string;
  icon: string | null;
  total: number;
}

interface TrendDatum {
  label: string;
  total: number;
}

interface Props {
  statusData: StatusDatum[];
  kategoriData: KategoriDatum[];
  trendData: TrendDatum[];
}

const TOOLTIP_STYLE = {
  backgroundColor: '#ffffff',
  border: 'none',
  borderRadius: '12px',
  boxShadow: '0 8px 30px rgba(42, 52, 57, 0.12)',
  padding: '10px 14px',
  fontFamily: 'var(--font-jakarta), sans-serif',
  fontSize: '12px',
  color: '#2A3439',
};

const LABEL_STYLE = {
  fontFamily: 'var(--font-jakarta), sans-serif',
  fontSize: 11,
  fill: '#677177',
  fontWeight: 600,
};

export default function DashboardCharts({
  statusData,
  kategoriData,
  trendData,
}: Props) {
  const totalLaporan = statusData.reduce((acc, d) => acc + d.value, 0);

  return (
    <div className="space-y-6">
      {/* Row 1: Status Donut + Kategori Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution — Donut */}
        <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-ambient">
          <div className="mb-4">
            <h3 className="font-display font-semibold text-on-surface text-lg">
              Status
            </h3>
          </div>

          {totalLaporan === 0 ? (
            <div className="h-64 flex items-center justify-center">
              <p className="text-sm text-[#677177]">Belum ada data</p>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="relative w-full sm:w-48 h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={80}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {statusData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={TOOLTIP_STYLE}
                      formatter={(value, name) => [`${value} laporan`, String(name)]}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <p className="text-3xl font-display font-bold text-on-surface">
                    {totalLaporan}
                  </p>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-[#677177] mt-0.5">
                    Total
                  </p>
                </div>
              </div>

              <div className="flex-1 space-y-3 w-full">
                {statusData.map((s) => {
                  const pct =
                    totalLaporan > 0
                      ? Math.round((s.value / totalLaporan) * 100)
                      : 0;
                  return (
                    <div
                      key={s.name}
                      className="flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className="w-3 h-3 rounded-full flex-shrink-0"
                          style={{ backgroundColor: s.color }}
                        />
                        <span className="text-sm font-semibold text-on-surface truncate">
                          {s.name}
                        </span>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <span className="text-sm font-bold text-on-surface">
                          {s.value}
                        </span>
                        <span className="text-[11px] font-semibold text-[#677177] ml-2">
                          {pct}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Top Kategori — Bar Horizontal */}
        <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-ambient">
          <div className="mb-4">
            <h3 className="font-display font-semibold text-on-surface text-lg">
              Kategori
            </h3>
          </div>

          {kategoriData.length === 0 ? (
            <div className="h-64 flex items-center justify-center">
              <p className="text-sm text-[#677177]">Belum ada data</p>
            </div>
          ) : (
            <ul className="space-y-4">
              {kategoriData.map((k) => (
                <li key={k.nama} className="flex items-center gap-3">
                  <span className="w-9 h-9 shrink-0 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                    <DynamicIcon iconName={k.icon} className="w-4 h-4" strokeWidth={1.75} />
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between gap-3 text-sm">
                      <span className="truncate text-on-surface">{k.nama}</span>
                      <span className="font-bold tabular-nums text-on-surface">{k.total}</span>
                    </div>
                    <div className="mt-1.5 h-2 rounded-full bg-surface-container-low overflow-hidden">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${(k.total / kategoriData[0].total) * 100}%` }}
                      />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Row 2: Trend 30 Hari — Area Chart Full Width */}
      <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-ambient">
        <div className="mb-4 flex items-baseline justify-between gap-2">
          <h3 className="font-display font-semibold text-on-surface text-lg">Laporan Masuk</h3>
          <p className="text-sm text-muted-foreground">30 hari</p>
        </div>

        <div className="h-48 sm:h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={trendData} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
              <XAxis
                dataKey="label"
                tick={LABEL_STYLE}
                axisLine={{ stroke: '#d9e1e6' }}
                tickLine={false}
                interval="preserveStartEnd"
                minTickGap={32}
              />
              <Tooltip
                cursor={{ fill: '#f0f4f7' }}
                contentStyle={TOOLTIP_STYLE}
                formatter={(value) => [`${value} laporan`, 'Masuk']}
              />
              <Bar dataKey="total" fill="#426464" radius={[6, 6, 0, 0]} maxBarSize={24} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

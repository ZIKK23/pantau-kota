'use client';

import { useEffect, useState } from 'react';
import { Layers, LucideIcon, TrendingUp, Users } from 'lucide-react';
import { STATUS_ICON } from '@/components/laporan/StatusCounts';
import { STATUS_CONFIG } from '@/types/laporan';

interface DashboardStatCardsProps {
  totalLaporan: number;
  menunggu: number;
  diproses: number;
  selesai: number;
  totalUser: number;
}

interface StatCard {
  label: string;
  value: number;
  suffix?: string;
  icon: LucideIcon;
  color: string;
}

function AnimatedNumber({
  value,
  suffix = '',
  delay = 0,
}: {
  value: number;
  suffix?: string;
  delay?: number;
}) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion || value === 0) {
      setDisplayValue(value);
      return;
    }

    let frameId = 0;
    let startTime: number | null = null;
    const duration = 900;

    const animate = (timestamp: number) => {
      if (startTime === null) startTime = timestamp + delay;

      const elapsed = Math.max(0, timestamp - startTime);
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = 1 - Math.pow(1 - progress, 3);

      setDisplayValue(Math.round(value * easedProgress));

      if (progress < 1) {
        frameId = requestAnimationFrame(animate);
      } else {
        setDisplayValue(value);
      }
    };

    setDisplayValue(0);
    frameId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frameId);
  }, [delay, value]);

  return (
    <>
      {displayValue}
      {suffix}
    </>
  );
}

export default function DashboardStatCards({
  totalLaporan,
  menunggu,
  diproses,
  selesai,
  totalUser,
}: DashboardStatCardsProps) {
  const completionRate =
    totalLaporan > 0 ? Math.round((selesai / totalLaporan) * 100) : 0;

  const cards: StatCard[] = [
    { label: 'Laporan', value: totalLaporan, icon: Layers, color: 'bg-primary/10 text-primary' },
    { label: 'Menunggu', value: menunggu, icon: STATUS_ICON.MENUNGGU, color: STATUS_CONFIG.MENUNGGU.bgClass },
    { label: 'Diproses', value: diproses, icon: STATUS_ICON.DIPROSES, color: STATUS_CONFIG.DIPROSES.bgClass },
    { label: 'Selesai', value: selesai, icon: STATUS_ICON.SELESAI, color: STATUS_CONFIG.SELESAI.bgClass },
    { label: 'Tuntas', value: completionRate, suffix: '%', icon: TrendingUp, color: 'bg-primary/10 text-primary' },
    { label: 'Warga', value: totalUser, icon: Users, color: 'bg-primary/10 text-primary' },
  ];

  return (
    <div className="grid grid-cols-3 xl:grid-cols-6 gap-2 sm:gap-4">
      {cards.map((card, index) => {
        const Icon = card.icon;
        const delay = index * 90;

        return (
          <div
            key={card.label}
            className="flex flex-col items-center gap-2 bg-surface-container-lowest rounded-2xl px-2 py-4 sm:p-5 text-center shadow-ambient animate-in fade-in slide-in-from-bottom-2 duration-500 motion-reduce:animate-none"
            style={{
              animationDelay: `${delay}ms`,
              animationFillMode: 'both',
            }}
          >
            <span className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center ${card.color}`}>
              <Icon className="w-5 h-5" strokeWidth={2} />
            </span>
            <p className="text-2xl sm:text-3xl font-display font-bold leading-none text-on-surface tabular-nums">
              <AnimatedNumber value={card.value} suffix={card.suffix} delay={delay} />
            </p>
            <p className="text-xs sm:text-sm font-medium text-muted-foreground">{card.label}</p>
          </div>
        );
      })}
    </div>
  );
}

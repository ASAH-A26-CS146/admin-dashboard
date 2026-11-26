import React from 'react';
import { Card } from '../ui/card';
import { Progress } from '../ui/progress';

export interface ModuleReadinessItem {
  label: string;
  active: number;
  total: number;
  percent: number;
}

interface ContentReadinessGaugeProps {
  overallActivePercent: number;
  totalActiveItems: number;
  totalAllItems: number;
  modules: ModuleReadinessItem[];
}

export const ContentReadinessGauge: React.FC<ContentReadinessGaugeProps> = ({
  overallActivePercent,
  totalActiveItems,
  totalAllItems,
  modules,
}) => {
  // Semi-circular arc gauge (180 degrees)
  const radius = 56;
  const arcLength = Math.PI * radius;
  const safePercent = Math.min(100, Math.max(0, overallActivePercent));
  const strokeDashoffset = arcLength - (safePercent / 100) * arcLength;

  return (
    <Card className="p-4 sm:p-5 rounded-lg h-full overflow-hidden min-w-0 bg-card border border-border flex flex-col justify-between">
      <div className="min-w-0">
        <h3 className="text-[15px] sm:text-base font-semibold text-foreground break-words">
          Kesiapan konten aktif
        </h3>

        {/* Semi-Circular Radial Arc Gauge SVG */}
        <div className="flex flex-col items-center mt-3 mb-2">
          <div className="relative w-40 h-24 flex items-end justify-center">
            <svg className="w-40 h-24" viewBox="0 0 144 84" aria-hidden="true">
              <defs>
                <linearGradient id="bloomGaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="hsl(var(--primary))" />
                  <stop offset="100%" stopColor="hsl(var(--accent))" />
                </linearGradient>
              </defs>
              <path
                d="M 16 72 A 56 56 0 0 1 128 72"
                fill="none"
                className="stroke-muted"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <path
                d="M 16 72 A 56 56 0 0 1 128 72"
                fill="none"
                stroke="url(#bloomGaugeGradient)"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={arcLength}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute bottom-1 inset-x-0 flex flex-col items-center text-center">
              <span className="text-2xl font-semibold text-foreground tabular-nums leading-none">
                {safePercent}%
              </span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground text-center break-words mt-1 tabular-nums">
            {totalActiveItems} dari {totalAllItems} item aktif
          </p>
        </div>
      </div>

      {/* 4 Baris Progres Mini Modul */}
      <div className="space-y-2.5 mt-3 w-full min-w-0">
        {modules.map((mod) => (
          <div key={mod.label} className="w-full min-w-0">
            <div className="flex items-baseline justify-between gap-2 min-w-0 mb-1">
              <span className="flex-1 min-w-0 truncate text-xs text-foreground/85">
                {mod.label}
              </span>
              <span className="shrink-0 text-xs text-muted-foreground tabular-nums whitespace-nowrap">
                {mod.active} dari {mod.total}
              </span>
            </div>
            <Progress
              value={mod.percent}
              className="h-1.5 rounded-sm bg-muted"
              indicatorClassName="bloom-bar-gradient"
            />
          </div>
        ))}
      </div>
    </Card>
  );
};

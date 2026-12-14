import React, { useEffect, useId, useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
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

function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
}

function getReadinessStatusLabel(percent: number): string {
  if (percent < 35) return 'Rendah';
  if (percent < 70) return 'Sedang';
  if (percent < 100) return 'Baik';
  return 'Siap penuh';
}

export const ContentReadinessGauge: React.FC<ContentReadinessGaugeProps> = ({
  overallActivePercent,
  totalActiveItems,
  totalAllItems,
  modules,
}) => {
  const gradientId = useId().replace(/:/g, '');
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      setHasEntered(true);
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const radius = 56;
  const strokeWidth = 12;
  const arcLength = Math.PI * radius;

  const safeOverallPercent = useMemo(
    () => Math.round(clampPercent(overallActivePercent)),
    [overallActivePercent]
  );

  const safeTotalAll = useMemo(
    () => (Number.isFinite(totalAllItems) && totalAllItems > 0 ? Math.floor(totalAllItems) : 0),
    [totalAllItems]
  );

  const safeTotalActive = useMemo(() => {
    if (!Number.isFinite(totalActiveItems) || totalActiveItems < 0) return 0;
    const floored = Math.floor(totalActiveItems);
    return safeTotalAll > 0 ? Math.min(floored, safeTotalAll) : floored;
  }, [totalActiveItems, safeTotalAll]);

  const statusLabel = useMemo(
    () => getReadinessStatusLabel(safeOverallPercent),
    [safeOverallPercent]
  );

  const animatedPercent = hasEntered ? safeOverallPercent : 0;
  const strokeDashoffset = arcLength - (animatedPercent / 100) * arcLength;

  const normalizedModules = useMemo(() => {
    if (!Array.isArray(modules) || modules.length === 0) return [];

    return modules.map((mod, index) => {
      const cleanLabel = mod.label?.trim() || `Modul ${index + 1}`;
      const rawTotal = Number.isFinite(mod.total) && mod.total > 0 ? Math.floor(mod.total) : 0;
      const rawActive =
        Number.isFinite(mod.active) && mod.active >= 0 ? Math.floor(mod.active) : 0;
      const clampedActive = rawTotal > 0 ? Math.min(rawActive, rawTotal) : rawActive;

      const computedPercent =
        rawTotal > 0
          ? Math.round(clampPercent((clampedActive / rawTotal) * 100))
          : Math.round(clampPercent(mod.percent));

      const barPercent = hasEntered ? computedPercent : 0;
      const isEmptyModule = rawTotal === 0 || clampedActive === 0;
      const needsAttention = rawTotal > 0 && clampedActive > 0 && computedPercent < 50;

      const slug = cleanLabel
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

      return {
        key: `${slug || 'mod'}-${index}-${rawTotal}`,
        label: cleanLabel,
        active: clampedActive,
        total: rawTotal,
        percent: computedPercent,
        barPercent,
        isEmptyModule,
        needsAttention,
      };
    });
  }, [modules, hasEntered]);

  const hasContent = safeTotalAll > 0 || normalizedModules.length > 0;

  const gaugeAriaLabel = `Kesiapan konten ${safeOverallPercent} persen, status ${statusLabel}, ${safeTotalActive} dari ${safeTotalAll} item aktif`;

  return (
    <Card className="p-4 sm:p-5 rounded-xl h-full overflow-hidden min-w-0 bg-card border border-border/80 hover:border-primary/30 transition-colors flex flex-col justify-between">
      <div className="min-w-0">
        {/* Header Kartu */}
        <div className="flex items-start justify-between gap-2.5">
          <h3 className="text-[15px] sm:text-base font-semibold tracking-tight text-foreground break-words">
            Kesiapan konten aktif
          </h3>
          {hasContent && (
            <span className="shrink-0 text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-secondary text-secondary-foreground tabular-nums">
              {safeOverallPercent}% siap
            </span>
          )}
        </div>

        {/* Empty State jika belum ada item/modul sama sekali */}
        {!hasContent ? (
          <div className="mt-5 rounded-xl border border-dashed border-border/90 bg-gradient-to-b from-secondary/35 to-muted/30 px-4 py-7 text-center flex flex-col items-center justify-center">
            <div className="w-10 h-10 rounded-full bloom-soft-gradient text-primary flex items-center justify-center mb-2.5">
              <Sparkles className="w-5 h-5" aria-hidden="true" />
            </div>
            <p className="text-xs sm:text-sm font-medium text-foreground">
              Belum ada konten untuk dinilai
            </p>
            <p className="text-xs text-muted-foreground mt-1 max-w-[260px] leading-relaxed">
              Tambahkan aset kanvas, katalog, atau jadwal workshop untuk melihat kesiapan konten aktif.
            </p>
          </div>
        ) : (
          <>
            {/* Semi-Circular Radial Arc Gauge SVG */}
            <div className="flex flex-col items-center mt-3 mb-2">
              <div className="relative w-44 h-24 sm:w-48 sm:h-26 flex items-end justify-center">
                <svg
                  role="img"
                  aria-label={gaugeAriaLabel}
                  className="w-full h-full overflow-visible"
                  viewBox="0 0 144 86"
                >
                  <defs>
                    <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="hsl(var(--primary))" />
                      <stop offset="100%" stopColor="hsl(var(--accent))" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M 16 72 A 56 56 0 0 1 128 72"
                    fill="none"
                    className="stroke-muted"
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                  />
                  <path
                    d="M 16 72 A 56 56 0 0 1 128 72"
                    fill="none"
                    stroke={`url(#${gradientId})`}
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    strokeDasharray={arcLength}
                    strokeDashoffset={strokeDashoffset}
                    style={{
                      transition: 'stroke-dashoffset 700ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                    className="motion-reduce:transition-none"
                  />
                </svg>

                <div className="absolute bottom-0.5 inset-x-0 flex flex-col items-center text-center pointer-events-none">
                  <span className="text-2xl sm:text-[26px] font-semibold tracking-tight text-foreground tabular-nums leading-none">
                    {safeOverallPercent}%
                  </span>
                  <span className="mt-1 inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-secondary/90 text-secondary-foreground leading-tight">
                    {statusLabel}
                  </span>
                </div>
              </div>

              <p className="text-xs text-muted-foreground text-center break-words mt-1.5 tabular-nums">
                <span className="font-medium text-foreground/90">{safeTotalActive}</span> dari{' '}
                <span className="font-medium text-foreground/90">{safeTotalAll}</span> item aktif
              </p>
            </div>

            {/* Daftar Progres Per Modul */}
            {normalizedModules.length > 0 && (
              <div className="space-y-3 mt-3 w-full min-w-0 pt-3 border-t border-border/60">
                {normalizedModules.map((mod) => {
                  const statusNote = mod.isEmptyModule
                    ? 'Belum ada aktif'
                    : mod.needsAttention
                      ? 'Perlu perhatian'
                      : null;

                  return (
                    <div key={mod.key} className="w-full min-w-0">
                      <div className="flex items-baseline justify-between gap-2 min-w-0 mb-1">
                        <div className="flex items-center gap-1.5 flex-1 min-w-0">
                          <span
                            title={mod.label}
                            className="truncate text-xs font-medium text-foreground/90"
                          >
                            {mod.label}
                          </span>
                          {statusNote && (
                            <span className="shrink-0 inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded bg-secondary/80 text-secondary-foreground leading-none">
                              <span
                                className="w-1.5 h-1.5 rounded-full bg-primary/80"
                                aria-hidden="true"
                              />
                              {statusNote}
                            </span>
                          )}
                        </div>

                        <div className="shrink-0 flex items-baseline gap-1.5 text-xs tabular-nums whitespace-nowrap">
                          <span className="text-muted-foreground">
                            {mod.active} dari {mod.total}
                          </span>
                          <span className="font-medium text-foreground/85">
                            ({mod.percent}%)
                          </span>
                        </div>
                      </div>

                      <Progress
                        value={mod.barPercent}
                        aria-label={`Progres ${mod.label}: ${mod.active} dari ${mod.total} aktif (${mod.percent}%)`}
                        className="h-1.5 rounded-full bg-muted"
                        indicatorClassName="bloom-bar-gradient transition-all duration-500 motion-reduce:transition-none"
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </Card>
  );
};
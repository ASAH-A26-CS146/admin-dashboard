import React, { useEffect, useMemo, useState } from 'react';
import { Flower2 } from 'lucide-react';
import { formatRupiah } from '../../utils/formatters';
import { Card } from '../ui/card';

export interface CategoryDistributionItem {
  name: string;
  count: number;
  percentage: number;
}

interface CategoryDonutChartProps {
  categories: CategoryDistributionItem[];
  totalProducts: number;
  minPrice: number;
  maxPrice: number;
}

const DONUT_TONES = [
  'hsl(var(--primary))',
  'hsl(var(--accent))',
  'hsl(330 74% 74%)',
  'hsl(263 72% 76%)',
  'hsl(330 62% 66%)',
  'hsl(263 58% 66%)',
];

interface ComputedSegment {
  key: string;
  name: string;
  count: number;
  percentage: number;
  color: string;
  targetLength: number;
  dashOffset: number;
  isOtherGroup: boolean;
}

export const CategoryDonutChart: React.FC<CategoryDonutChartProps> = ({
  categories,
  totalProducts,
  minPrice,
  maxPrice,
}) => {
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      setHasEntered(true);
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const radius = 52;
  const strokeWidth = 14;
  const circumference = 2 * Math.PI * radius;

  const { segments, totalCategoryCount } = useMemo(() => {
    const normalized = categories
      .filter((item) => item && (item.count > 0 || item.name.trim().length > 0))
      .map((item, idx) => ({
        name: item.name.trim() || 'Tanpa kategori',
        count: Math.max(0, item.count),
        percentage: Math.max(0, item.percentage),
        rawIndex: idx,
      }))
      .sort((a, b) => b.count - a.count);

    let grouped: Array<{
      name: string;
      count: number;
      percentage: number;
      isOtherGroup: boolean;
    }> = [];

    if (normalized.length > 5) {
      const topFive = normalized.slice(0, 5).map((item) => ({
        name: item.name,
        count: item.count,
        percentage: item.percentage,
        isOtherGroup: false,
      }));

      const overflowItems = normalized.slice(5);
      const overflowCount = overflowItems.reduce((sum, item) => sum + item.count, 0);
      const overflowPercentage = overflowItems.reduce((sum, item) => sum + item.percentage, 0);

      grouped = [
        ...topFive,
        {
          name: 'Lainnya',
          count: overflowCount,
          percentage: Math.min(100, overflowPercentage),
          isOtherGroup: true,
        },
      ];
    } else {
      grouped = normalized.map((item) => ({
        name: item.name,
        count: item.count,
        percentage: item.percentage,
        isOtherGroup: false,
      }));
    }

    const denominator =
      totalProducts > 0
        ? totalProducts
        : grouped.reduce((sum, item) => sum + item.count, 0);

    const visibleSegmentsCount = grouped.filter((g) => g.count > 0).length;
    const gapAllowance =
      visibleSegmentsCount > 1 ? Math.min(8, visibleSegmentsCount * 3.5) : 0;

    let cumulativeFraction = 0;
    const computed: ComputedSegment[] = grouped.map((item, idx) => {
      const fraction = denominator > 0 ? item.count / denominator : 0;
      const rawLength = fraction * circumference;
      const adjustedLength =
        visibleSegmentsCount > 1
          ? Math.max(0, rawLength - gapAllowance / visibleSegmentsCount)
          : rawLength;
      const dashOffset = -cumulativeFraction * circumference;
      cumulativeFraction += fraction;

      const color = item.isOtherGroup
        ? DONUT_TONES[DONUT_TONES.length - 1]
        : DONUT_TONES[idx % DONUT_TONES.length];

      const safeSlug = item.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

      return {
        key: `${safeSlug || 'cat'}-${idx}-${item.count}`,
        name: item.name,
        count: item.count,
        percentage: item.percentage,
        color,
        targetLength: adjustedLength,
        dashOffset,
        isOtherGroup: item.isOtherGroup,
      };
    });

    const sumCount = grouped.reduce((sum, item) => sum + item.count, 0);
    return {
      segments: computed,
      totalCategoryCount: totalProducts > 0 ? totalProducts : sumCount,
    };
  }, [categories, totalProducts, circumference]);

  const activeSegment = useMemo(
    () => segments.find((seg) => seg.key === activeKey) ?? null,
    [segments, activeKey]
  );

  const hasData = totalCategoryCount > 0 && segments.some((seg) => seg.count > 0);

  const svgSummaryText = useMemo(() => {
    if (!hasData) return 'Belum ada data distribusi produk katalog.';
    return segments
      .filter((s) => s.count > 0)
      .map((s) => `${s.name}: ${s.count} produk (${s.percentage}%)`)
      .join(', ');
  }, [hasData, segments]);

  return (
    <Card className="p-4 sm:p-5 rounded-xl h-full overflow-hidden min-w-0 bg-card border border-border/80 hover:border-primary/30 transition-colors flex flex-col justify-between">
      <div className="min-w-0">
        {/* Header */}
        <div className="flex items-start justify-between gap-2.5">
          <div className="min-w-0">
            <h3 className="text-[15px] sm:text-base font-semibold tracking-tight text-foreground break-words">
              Distribusi produk katalog
            </h3>
            <p className="text-xs sm:text-[13px] text-muted-foreground mt-0.5 break-words">
              Proporsi produk buket siap pesan berdasarkan kategori.
            </p>
          </div>
          {hasData && (
            <span className="shrink-0 text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-secondary text-secondary-foreground tabular-nums">
              {segments.length} kategori
            </span>
          )}
        </div>

        {/* Konten Utama atau Empty State */}
        {!hasData ? (
          <div className="mt-5 rounded-xl border border-dashed border-border/90 bg-gradient-to-b from-secondary/35 to-muted/30 px-4 py-7 text-center flex flex-col items-center justify-center">
            <div className="w-10 h-10 rounded-full bloom-soft-gradient text-primary flex items-center justify-center mb-2.5">
              <Flower2 className="w-5 h-5" aria-hidden="true" />
            </div>
            <p className="text-xs sm:text-sm font-medium text-foreground">
              Belum ada produk di dalam katalog
            </p>
            <p className="text-xs text-muted-foreground mt-1 max-w-[260px] leading-relaxed">
              Tambahkan buket siap pesan agar distribusi kategori dan rentang harga tampil di sini.
            </p>
          </div>
        ) : (
          <div className="mt-5 flex flex-col sm:flex-row items-center gap-5 sm:gap-6 w-full min-w-0">
            {/* Multi-Segment SVG Donut Chart */}
            <div className="relative w-36 h-36 sm:w-[156px] sm:h-[156px] shrink-0 flex items-center justify-center">
              <svg
                role="img"
                aria-label={`Donut distribusi produk katalog: ${svgSummaryText}`}
                className="w-full h-full -rotate-90 overflow-visible"
                viewBox="0 0 144 144"
              >
                <circle
                  cx="72"
                  cy="72"
                  r={radius}
                  fill="none"
                  className="stroke-muted"
                  strokeWidth={strokeWidth}
                />
                {segments.map((seg) => {
                  const isHighlighted = activeKey === seg.key;
                  const isDimmed = activeKey !== null && !isHighlighted;
                  const currentLength = hasEntered ? seg.targetLength : 0;

                  return (
                    <circle
                      key={seg.key}
                      cx="72"
                      cy="72"
                      r={radius}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth={isHighlighted ? strokeWidth + 2 : strokeWidth}
                      strokeLinecap="round"
                      strokeDasharray={`${Math.max(0, currentLength)} ${circumference}`}
                      strokeDashoffset={seg.dashOffset}
                      tabIndex={0}
                      role="button"
                      aria-label={`${seg.name}: ${seg.count} produk, ${seg.percentage}%`}
                      onMouseEnter={() => setActiveKey(seg.key)}
                      onMouseLeave={() => setActiveKey(null)}
                      onFocus={() => setActiveKey(seg.key)}
                      onBlur={() => setActiveKey(null)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setActiveKey((prev) => (prev === seg.key ? null : seg.key));
                        }
                      }}
                      style={{
                        opacity: isDimmed ? 0.35 : 1,
                        transition:
                          'stroke-dasharray 650ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease, stroke-width 200ms ease',
                      }}
                      className="cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
                    />
                  );
                })}
              </svg>

              {/* Teks Tengah Donut (Dinamis saat Hover/Fokus) */}
              <div
                aria-live="polite"
                className="pointer-events-none absolute inset-6 rounded-full flex flex-col items-center justify-center text-center px-1.5"
              >
                {activeSegment ? (
                  <>
                    <span className="text-[11px] font-medium text-muted-foreground leading-tight line-clamp-1 w-full">
                      {activeSegment.name}
                    </span>
                    <span className="text-lg sm:text-xl font-semibold tracking-tight text-foreground tabular-nums leading-tight mt-0.5">
                      {activeSegment.count}
                    </span>
                    <span className="text-[11px] font-medium text-primary tabular-nums leading-tight mt-0.5">
                      {activeSegment.percentage}% produk
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-2xl font-semibold tracking-tight text-foreground tabular-nums leading-none">
                      {totalCategoryCount}
                    </span>
                    <span className="text-[11px] text-muted-foreground mt-1">
                      Total produk
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Legenda Terstruktur dengan Mini Progress Bar */}
            <div className="space-y-1.5 flex-1 w-full min-w-0">
              {segments.map((seg) => {
                const isHighlighted = activeKey === seg.key;
                const isDimmed = activeKey !== null && !isHighlighted;
                const barWidthPercent = Math.min(100, Math.max(0, seg.percentage));

                return (
                  <button
                    key={seg.key}
                    type="button"
                    onMouseEnter={() => setActiveKey(seg.key)}
                    onMouseLeave={() => setActiveKey(null)}
                    onFocus={() => setActiveKey(seg.key)}
                    onBlur={() => setActiveKey(null)}
                    onClick={() =>
                      setActiveKey((prev) => (prev === seg.key ? null : seg.key))
                    }
                    style={{ opacity: isDimmed ? 0.5 : 1 }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg transition-all duration-150 motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-ring min-w-0 ${
                      isHighlighted
                        ? 'bg-secondary/80 ring-1 ring-primary/30'
                        : 'hover:bg-muted/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 min-w-0">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: seg.color }}
                          aria-hidden="true"
                        />
                        <span className="text-xs sm:text-[13px] font-medium text-foreground truncate min-w-0">
                          {seg.name}
                        </span>
                      </div>
                      <span className="shrink-0 text-xs text-muted-foreground tabular-nums whitespace-nowrap">
                        {seg.count} ({seg.percentage}%)
                      </span>
                    </div>

                    <div className="mt-1.5 h-1 w-full rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500 motion-reduce:transition-none"
                        style={{
                          width: hasEntered ? `${barWidthPercent}%` : '0%',
                          backgroundColor: seg.color,
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Teks Pembaca Layar Ringkas */}
      <span className="sr-only">{svgSummaryText}</span>

      {/* Footer Rentang Harga */}
      <div className="mt-4 pt-3 border-t border-border/80 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between text-xs text-muted-foreground min-w-0">
        <span className="break-words tabular-nums">
          {hasData
            ? `Rentang harga ${formatRupiah(minPrice)} sampai ${formatRupiah(maxPrice)}`
            : 'Rentang harga belum tersedia'}
        </span>
        <span className="tabular-nums shrink-0 font-medium text-foreground/80">
          {totalCategoryCount} item
        </span>
      </div>
    </Card>
  );
};
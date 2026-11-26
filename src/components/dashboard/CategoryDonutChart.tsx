import React from 'react';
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

export const CategoryDonutChart: React.FC<CategoryDonutChartProps> = ({
  categories,
  totalProducts,
  minPrice,
  maxPrice,
}) => {
  const radius = 52;
  const strokeWidth = 18;
  const circumference = 2 * Math.PI * radius;

  let cumulativeFraction = 0;
  const segments = categories.map((item, idx) => {
    const fraction = totalProducts > 0 ? item.count / totalProducts : 0;
    const dashLength = fraction * circumference;
    const dashOffset = -cumulativeFraction * circumference;
    cumulativeFraction += fraction;

    return {
      ...item,
      color: DONUT_TONES[idx % DONUT_TONES.length],
      dashLength,
      dashOffset,
    };
  });

  return (
    <Card className="p-4 sm:p-5 rounded-lg h-full overflow-hidden min-w-0 bg-card border border-border flex flex-col justify-between">
      <div className="min-w-0">
        <h3 className="text-[15px] sm:text-base font-semibold text-foreground break-words">
          Distribusi produk katalog
        </h3>
        <p className="text-xs sm:text-[13px] text-muted-foreground mt-0.5 break-words">
          Proporsi produk buket siap pesan berdasarkan kategori.
        </p>

        {categories.length === 0 ? (
          <p className="text-xs sm:text-sm text-muted-foreground mt-6">
            Belum ada produk di dalam katalog.
          </p>
        ) : (
          <div className="mt-5 flex flex-col min-[420px]:flex-row items-center gap-5 w-full min-w-0">
            {/* Multi-Segment SVG Donut Chart */}
            <div className="relative w-36 h-36 sm:w-[148px] sm:h-[148px] shrink-0 flex items-center justify-center">
              <svg
                className="w-full h-full -rotate-90"
                viewBox="0 0 144 144"
                aria-hidden="true"
              >
                <circle
                  cx="72"
                  cy="72"
                  r={radius}
                  fill="none"
                  className="stroke-muted"
                  strokeWidth={strokeWidth}
                />
                {segments.map((seg) => (
                  <circle
                    key={seg.name}
                    cx="72"
                    cy="72"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={strokeWidth}
                    strokeDasharray={`${Math.max(0, seg.dashLength - 2)} ${circumference}`}
                    strokeDashoffset={seg.dashOffset}
                    className="transition-all duration-500"
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
                <span className="text-2xl font-semibold text-foreground tabular-nums leading-none">
                  {totalProducts}
                </span>
                <span className="text-xs text-muted-foreground mt-1">Total produk</span>
              </div>
            </div>

            {/* Legenda Terstruktur */}
            <div className="space-y-2.5 flex-1 w-full min-w-0">
              {segments.map((seg) => (
                <div
                  key={seg.name}
                  className="flex items-center justify-between gap-2.5 min-w-0"
                >
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: seg.color }}
                      aria-hidden="true"
                    />
                    <span className="text-xs sm:text-sm font-medium text-foreground truncate flex-1 min-w-0">
                      {seg.name}
                    </span>
                  </div>
                  <span className="shrink-0 text-xs text-muted-foreground tabular-nums whitespace-nowrap">
                    {seg.count} produk ({seg.percentage}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-border flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between text-xs text-muted-foreground min-w-0">
        <span className="break-words tabular-nums">
          {totalProducts > 0
            ? `Rentang harga ${formatRupiah(minPrice)} sampai ${formatRupiah(maxPrice)}`
            : 'Rentang harga belum tersedia'}
        </span>
        <span className="tabular-nums shrink-0">{categories.length} kategori</span>
      </div>
    </Card>
  );
};

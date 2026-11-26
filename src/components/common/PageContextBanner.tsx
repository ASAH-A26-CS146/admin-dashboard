import React from 'react';
import { AmbientCardBackdrop } from './AmbientCardBackdrop';

interface PageContextBannerProps {
  imageUrl: string;
  title: string;
  subtitle: string;
}

export const PageContextBanner: React.FC<PageContextBannerProps> = ({
  imageUrl,
  title,
  subtitle,
}) => {
  return (
    <div className="rounded-lg border border-border overflow-hidden relative bg-[#2b1532] text-white p-4 sm:p-5 min-w-0">
      <AmbientCardBackdrop imageUrl={imageUrl} />
      <div className="relative z-10 max-w-2xl min-w-0">
        <h2 className="text-[15px] sm:text-base font-semibold text-white break-words leading-snug">
          {title}
        </h2>
        <p className="text-xs sm:text-sm text-white/85 leading-relaxed mt-1 break-words">
          {subtitle}
        </p>
      </div>
    </div>
  );
};

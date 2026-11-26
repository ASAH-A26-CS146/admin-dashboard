import React, { useState } from 'react';
import { cn } from '../../lib/utils';

interface AmbientCardBackdropProps {
  imageUrl: string;
  className?: string;
}

export const AmbientCardBackdrop: React.FC<AmbientCardBackdropProps> = ({
  imageUrl,
  className,
}) => {
  const [hasError, setHasError] = useState(false);

  return (
    <>
      {!hasError && (
        <img
          src={imageUrl}
          alt=""
          aria-hidden="true"
          loading="lazy"
          onError={() => setHasError(true)}
          className={cn(
            'pointer-events-none select-none absolute inset-0 h-full w-full object-cover opacity-75 transition-opacity duration-300',
            className
          )}
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#361c3d]/60"
      />
    </>
  );
};

import React from 'react';
import { AlertCircle, Inbox, Plus, RotateCw } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Skeleton } from '../ui/skeleton';

interface EmptyOrErrorStateProps {
  mode: 'loading' | 'empty' | 'error';
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  skeletonCount?: number;
}

export const EmptyOrErrorState: React.FC<EmptyOrErrorStateProps> = ({
  mode,
  title,
  description,
  actionLabel,
  onAction,
  skeletonCount = 4,
}) => {
  if (mode === 'loading') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 w-full min-w-0">
        {Array.from({ length: skeletonCount }).map((_, idx) => (
          <Card key={idx} className="p-4 sm:p-5 space-y-3 overflow-hidden">
            <Skeleton className="h-32 w-full rounded-md" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3.5 w-1/2" />
          </Card>
        ))}
      </div>
    );
  }

  if (mode === 'error') {
    return (
      <div className="w-full max-w-2xl min-w-0">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>{title || 'Gagal memuat data'}</AlertTitle>
          <AlertDescription className="space-y-3 mt-1">
            <p>{description || 'Terjadi kendala saat mengambil data dari server.'}</p>
            {onAction && (
              <Button type="button" variant="outline" size="sm" onClick={onAction}>
                <RotateCw className="w-3.5 h-3.5" />
                <span>{actionLabel || 'Coba lagi'}</span>
              </Button>
            )}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <Card className="w-full p-8 sm:p-10 flex flex-col items-center justify-center text-center">
      <div className="w-10 h-10 rounded-md bg-muted text-muted-foreground flex items-center justify-center mb-3">
        <Inbox className="w-5 h-5" />
      </div>
      <div className="text-sm sm:text-[15px] font-semibold text-foreground">
        {title || 'Belum ada data'}
      </div>
      {description && (
        <p className="text-xs sm:text-[13px] text-muted-foreground mt-1 max-w-md leading-relaxed break-words">
          {description}
        </p>
      )}
      {onAction && actionLabel && (
        <Button type="button" onClick={onAction} className="mt-4">
          <Plus className="w-4 h-4" />
          <span>{actionLabel}</span>
        </Button>
      )}
    </Card>
  );
};

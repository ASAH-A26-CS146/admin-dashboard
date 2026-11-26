import React from 'react';
import { Loader2 } from 'lucide-react';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { cn } from '../../lib/utils';
import { Button } from '../ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '../ui/sheet';

interface ResponsiveFormContainerProps {
  open: boolean;
  title: string;
  onClose: () => void;
  formId?: string;
  submitLabel?: string;
  cancelLabel?: string;
  isSubmitting?: boolean;
  maxWidthClass?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export const ResponsiveFormContainer: React.FC<ResponsiveFormContainerProps> = ({
  open,
  title,
  onClose,
  formId,
  submitLabel = 'Simpan',
  cancelLabel = 'Batal',
  isSubmitting = false,
  maxWidthClass = 'sm:max-w-[560px]',
  footer,
  children,
}) => {
  const isTabletOrUp = useMediaQuery('(min-width: 768px)');

  const resolvedFooter =
    footer !== undefined ? (
      footer
    ) : (
      <div className="flex items-center justify-end gap-2 w-full min-w-0">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={isSubmitting}
          className="shrink-0 whitespace-nowrap"
        >
          {cancelLabel}
        </Button>
        <Button
          type="submit"
          form={formId}
          disabled={isSubmitting}
          className="shrink-0 whitespace-nowrap"
        >
          {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
          <span>{submitLabel}</span>
        </Button>
      </div>
    );

  if (!isTabletOrUp) {
    return (
      <Sheet open={open} onOpenChange={(next) => !next && onClose()}>
        <SheetContent
          side="bottom"
          className="h-[88dvh] max-h-[88dvh] w-full max-w-full p-0 flex flex-col gap-0 rounded-t-xl overflow-hidden border-t border-border bg-card text-card-foreground"
        >
          <SheetHeader className="shrink-0 px-4 pt-3 pb-3 border-b border-border text-left">
            <div
              className="w-10 h-1 rounded-sm bg-muted-foreground/30 mx-auto mb-2"
              aria-hidden="true"
            />
            <SheetTitle className="text-base font-semibold text-card-foreground pr-7 break-words">
              {title}
            </SheetTitle>
            <SheetDescription className="sr-only">{title}</SheetDescription>
          </SheetHeader>

          <div className="popup-scroll-area px-4 py-4">{children}</div>

          {resolvedFooter && (
            <div className="shrink-0 px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] border-t border-border bg-card">
              {resolvedFooter}
            </div>
          )}
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent
        className={cn(
          'w-[calc(100%-2rem)] max-h-[calc(100dvh-48px)] p-0 flex flex-col gap-0 rounded-lg overflow-hidden border-border bg-card text-card-foreground',
          maxWidthClass
        )}
      >
        <DialogHeader className="shrink-0 px-6 py-4 border-b border-border text-left">
          <DialogTitle className="text-base sm:text-lg font-semibold text-card-foreground pr-7 break-words">
            {title}
          </DialogTitle>
          <DialogDescription className="sr-only">{title}</DialogDescription>
        </DialogHeader>

        <div className="popup-scroll-area px-6 py-4 [scrollbar-gutter:stable]">{children}</div>

        {resolvedFooter && (
          <div className="shrink-0 px-6 py-3.5 border-t border-border bg-card flex items-center justify-end gap-2">
            {resolvedFooter}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

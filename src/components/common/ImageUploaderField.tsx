import React, { useEffect, useId, useRef, useState } from 'react';
import { AlertTriangle, Image as ImageIcon, Link2, Loader2, Upload, X } from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { MediaUploadFolder } from '../../types/admin.types';
import {
  checkUrlFormatWarning,
  ImageDimensions,
  readImageDimensions,
  validateImageFile,
} from '../../utils/imageValidator';
import { cn } from '../../lib/utils';
import { Alert, AlertDescription } from '../ui/alert';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';

interface ImageUploaderFieldProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  folder: MediaUploadFolder;
  requireTransparentFormat?: boolean;
  previewAspect?: 'square' | 'portrait' | 'landscape';
  helperText?: string;
  placeholder?: string;
  allowClear?: boolean;
  onDimensionsChange?: (dims: ImageDimensions | null) => void;
  error?: string;
}

export const ImageUploaderField: React.FC<ImageUploaderFieldProps> = ({
  label,
  value,
  onChange,
  folder,
  requireTransparentFormat = false,
  previewAspect = 'square',
  helperText,
  placeholder = 'https://cdn.bloomcraft.id/...',
  allowClear = false,
  onDimensionsChange,
  error,
}) => {
  const { uploadMediaFile } = useAdmin();
  const inputId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [mode, setMode] = useState<'upload' | 'url'>('upload');
  const [isUploading, setIsUploading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [formatWarning, setFormatWarning] = useState<string | null>(null);
  const [dimensions, setDimensions] = useState<ImageDimensions | null>(null);

  useEffect(() => {
    let active = true;
    const trimmed = (value || '').trim();

    if (!trimmed) {
      setDimensions(null);
      setFormatWarning(null);
      onDimensionsChange?.(null);
      return;
    }

    setFormatWarning(checkUrlFormatWarning(trimmed, requireTransparentFormat));

    void readImageDimensions(trimmed).then((dims) => {
      if (!active) return;
      setDimensions(dims);
      onDimensionsChange?.(dims);
    });

    return () => {
      active = false;
    };
  }, [value, requireTransparentFormat, onDimensionsChange]);

  const processFile = async (file: File) => {
    setUploadError(null);
    const validation = validateImageFile(file, requireTransparentFormat);
    if (!validation.valid) {
      setUploadError(validation.error || 'File gambar tidak valid.');
      return;
    }

    setFormatWarning(validation.warning || null);
    setIsUploading(true);
    try {
      const uploaded = await uploadMediaFile(file, folder);
      onChange(uploaded.url);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Gagal mengunggah gambar.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  const previewClass =
    previewAspect === 'landscape'
      ? 'aspect-[16/9] max-h-44 w-full'
      : previewAspect === 'portrait'
      ? 'aspect-[4/5] max-h-48 w-full max-w-[200px]'
      : 'aspect-square max-h-40 w-full max-w-[160px]';

  return (
    <div className="space-y-2 w-full min-w-0">
      <div className="flex items-center justify-between gap-2 min-w-0">
        <Label htmlFor={inputId} className="break-words">
          {label}
        </Label>
        {dimensions && (
          <span className="text-xs text-muted-foreground tabular-nums shrink-0 whitespace-nowrap">
            {dimensions.width} × {dimensions.height} px
          </span>
        )}
      </div>

      <div className="w-full max-w-full min-w-0 overflow-hidden">
        <Tabs value={mode} onValueChange={(v) => setMode(v as 'upload' | 'url')}>
          <TabsList className="w-full grid grid-cols-2">
            <TabsTrigger value="upload" className="gap-1.5 text-xs sm:text-sm">
              <Upload className="w-3.5 h-3.5" />
              <span>Upload file</span>
            </TabsTrigger>
            <TabsTrigger value="url" className="gap-1.5 text-xs sm:text-sm">
              <Link2 className="w-3.5 h-3.5" />
              <span>URL gambar</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upload" className="mt-2.5">
            <div
              role="button"
              tabIndex={0}
              onClick={() => !isUploading && fileInputRef.current?.click()}
              onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && !isUploading) {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={handleDrop}
              className={cn(
                'w-full rounded-md border border-dashed p-4 text-center cursor-pointer transition-colors',
                isDragOver
                  ? 'border-primary bg-primary/10'
                  : 'border-border bg-muted/50 hover:border-primary/50 hover:bg-muted/80',
                isUploading && 'pointer-events-none opacity-70'
              )}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept={
                  requireTransparentFormat
                    ? 'image/png,image/webp'
                    : 'image/png,image/webp,image/jpeg'
                }
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="flex flex-col items-center justify-center gap-1.5">
                {isUploading ? (
                  <Loader2 className="w-5 h-5 text-primary animate-spin" />
                ) : (
                  <Upload className="w-5 h-5 text-muted-foreground" />
                )}
                <p className="text-xs sm:text-[13px] font-medium text-foreground break-words">
                  {isUploading ? 'Mengunggah gambar...' : 'Pilih atau seret file gambar ke sini'}
                </p>
                <p className="text-xs text-muted-foreground break-words">
                  {requireTransparentFormat
                    ? 'Disarankan PNG atau WEBP transparan, maks. 5 MB'
                    : 'Format PNG, WEBP, atau JPG, maks. 5 MB'}
                </p>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="url" className="mt-2.5">
            <Input
              id={inputId}
              type="text"
              value={value || ''}
              onChange={(e) => {
                setUploadError(null);
                onChange(e.target.value);
              }}
              placeholder={placeholder}
            />
          </TabsContent>
        </Tabs>
      </div>

      {helperText && (
        <p className="text-xs text-muted-foreground leading-normal break-words">{helperText}</p>
      )}

      {uploadError && (
        <Alert variant="destructive" className="py-2.5">
          <AlertTriangle className="w-4 h-4" />
          <AlertDescription>{uploadError}</AlertDescription>
        </Alert>
      )}

      {formatWarning && !uploadError && (
        <Alert variant="warning" className="py-2.5">
          <AlertTriangle className="w-4 h-4" />
          <AlertDescription>{formatWarning}</AlertDescription>
        </Alert>
      )}

      {error && <p className="text-xs text-destructive break-words">{error}</p>}

      {value ? (
        <div className="space-y-1.5">
          <div
            className={cn(
              'rounded-md border border-border overflow-hidden flex items-center justify-center',
              requireTransparentFormat ? 'checkerboard-bg' : 'bg-muted',
              previewClass
            )}
          >
            <img
              src={value}
              alt={label}
              className={cn(
                'w-full h-full',
                requireTransparentFormat ? 'object-contain p-2' : 'object-cover'
              )}
            />
          </div>
          {allowClear && (
            <button
              type="button"
              onClick={() => {
                setUploadError(null);
                onChange('');
              }}
              className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition-colors"
            >
              <X className="w-3.5 h-3.5" />
              <span>Hapus gambar</span>
            </button>
          )}
        </div>
      ) : (
        <div
          className={cn(
            'rounded-md border border-dashed border-border bg-muted/50 flex flex-col items-center justify-center gap-1 text-muted-foreground',
            previewAspect === 'landscape' ? 'h-24 w-full' : 'h-24 w-24'
          )}
        >
          <ImageIcon className="w-5 h-5" />
          <span className="text-xs">Belum ada foto</span>
        </div>
      )}
    </div>
  );
};

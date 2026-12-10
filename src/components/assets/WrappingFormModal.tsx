import React, { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertTriangle, Layers, RotateCcw } from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { useAdmin } from '../../context/AdminContext';
import { ImageDimensions } from '../../utils/imageValidator';
import { ImageUploaderField } from '../common/ImageUploaderField';
import { ResponsiveFormContainer } from '../common/ResponsiveFormContainer';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { RupiahInput } from '../ui/rupiah-input';
import { Slider } from '../ui/slider';
import { Switch } from '../ui/switch';

const wrappingSchema = z.object({
  name: z.string().trim().min(1, 'Nama varian wrapping wajib diisi'),
  basePrice: z
    .number({ error: 'Harga dasar wajib berupa angka' })
    .min(0, 'Harga tidak boleh negatif'),
  backImageUrl: z.string().trim().min(1, 'Gambar layer belakang wajib diisi'),
  frontImageUrl: z.string().trim().min(1, 'Gambar layer depan wajib diisi'),
  thumbnailUrl: z.string().trim(),
  frontLayerOpacity: z
    .number({ error: 'Opasitas lapisan depan wajib berupa angka' })
    .min(0, 'Opasitas minimal 0')
    .max(1, 'Opasitas maksimal 1'),
  isActive: z.boolean(),
});

type WrappingFormValues = z.infer<typeof wrappingSchema>;

export const WrappingFormModal: React.FC = () => {
  const {
    isWrappingModalOpen,
    editingWrapping,
    closeWrappingModal,
    createWrapping,
    updateWrapping,
    flowers,
  } = useAdmin();

  const [backDims, setBackDims] = useState<ImageDimensions | null>(null);
  const [frontDims, setFrontDims] = useState<ImageDimensions | null>(null);

  const {
    register,
    control,
    watch,
    setValue,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<WrappingFormValues>({
    resolver: zodResolver(wrappingSchema),
    defaultValues: {
      name: '',
      basePrice: 25000,
      backImageUrl: '',
      frontImageUrl: '',
      thumbnailUrl: '',
      frontLayerOpacity: 1,
      isActive: true,
    },
  });

  useEffect(() => {
    if (!isWrappingModalOpen) return;
    if (editingWrapping) {
      reset({
        name: editingWrapping.name,
        basePrice: editingWrapping.basePrice,
        backImageUrl: editingWrapping.backImageUrl,
        frontImageUrl: editingWrapping.frontImageUrl,
        thumbnailUrl: editingWrapping.thumbnailUrl || '',
        frontLayerOpacity:
          typeof editingWrapping.frontLayerOpacity === 'number'
            ? editingWrapping.frontLayerOpacity
            : 1,
        isActive: editingWrapping.isActive,
      });
    } else {
      reset({
        name: '',
        basePrice: 25000,
        backImageUrl: '',
        frontImageUrl: '',
        thumbnailUrl: '',
        frontLayerOpacity: 1,
        isActive: true,
      });
    }
  }, [isWrappingModalOpen, editingWrapping, reset]);

  const backImageUrl = watch('backImageUrl');
  const frontImageUrl = watch('frontImageUrl');
  const frontLayerOpacity = watch('frontLayerOpacity') ?? 1;
  const sampleFlower = flowers.find((f) => f.isActive) || flowers[0];

  const hasDimensionMismatch =
    Boolean(frontDims && backDims) &&
    (frontDims!.width !== backDims!.width || frontDims!.height !== backDims!.height);

  const onSubmit = async (values: WrappingFormValues) => {
    try {
      const payload = {
        name: values.name.trim(),
        basePrice: values.basePrice,
        backImageUrl: values.backImageUrl.trim(),
        frontImageUrl: values.frontImageUrl.trim(),
        thumbnailUrl: values.thumbnailUrl.trim() || null,
        frontLayerOpacity: Number(values.frontLayerOpacity.toFixed(2)),
        isActive: values.isActive,
      };
      if (editingWrapping) {
        await updateWrapping(editingWrapping.id, payload);
      } else {
        await createWrapping(payload);
      }
      closeWrappingModal();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal menyimpan varian wrapping.');
    }
  };

  return (
    <ResponsiveFormContainer
      open={isWrappingModalOpen}
      title={editingWrapping ? 'Ubah Varian Wrapping' : 'Tambah Varian Wrapping'}
      onClose={closeWrappingModal}
      formId="wrapping-asset-form"
      submitLabel="Simpan"
      isSubmitting={isSubmitting}
      maxWidthClass="sm:max-w-[760px]"
    >
      <form
        id="wrapping-asset-form"
        onSubmit={(e) => void handleSubmit(onSubmit)(e)}
        className="w-full min-w-0 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full min-w-0">
          {/* Kolom Kiri: Data & Upload Layer */}
          <div className="space-y-4 min-w-0">
            <div className="space-y-1.5">
              <Label htmlFor="wrapping-name">Nama varian wrapping</Label>
              <Input
                id="wrapping-name"
                placeholder="Contoh: Soft Pink"
                {...register('name')}
              />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="wrapping-price">Harga dasar wrapping</Label>
              <Controller
                control={control}
                name="basePrice"
                render={({ field }) => (
                  <RupiahInput
                    id="wrapping-price"
                    value={field.value}
                    onChange={(val) => field.onChange(val ?? 0)}
                    placeholder="Rp25.000"
                  />
                )}
              />
              {errors.basePrice && (
                <p className="text-xs text-destructive">{errors.basePrice.message}</p>
              )}
            </div>

            <Controller
              control={control}
              name="backImageUrl"
              render={({ field }) => (
                <ImageUploaderField
                  label="Layer belakang (di belakang bunga)"
                  value={field.value}
                  onChange={field.onChange}
                  folder="wrappings"
                  requireTransparentFormat
                  previewAspect="portrait"
                  onDimensionsChange={setBackDims}
                  error={errors.backImageUrl?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="frontImageUrl"
              render={({ field }) => (
                <ImageUploaderField
                  label="Layer depan (menutupi tangkai bunga)"
                  value={field.value}
                  onChange={field.onChange}
                  folder="wrappings"
                  requireTransparentFormat
                  previewAspect="portrait"
                  onDimensionsChange={setFrontDims}
                  error={errors.frontImageUrl?.message}
                />
              )}
            />
          </div>

          {/* Kolom Kanan: Interactive Sandwich Layer Preview */}
          <div className="space-y-4 min-w-0">
            <div className="rounded-lg border border-border bg-muted/50 p-4 space-y-3 min-w-0">
              <div className="flex items-center gap-2 min-w-0">
                <Layers className="w-4 h-4 text-primary shrink-0" />
                <h4 className="text-sm font-semibold text-foreground">
                  Pratinjau Sandwich Layer
                </h4>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed break-words">
                Periksa keselarasan lapisan belakang, sampel bunga di tengah, dan lapisan depan sebelum disimpan.
              </p>

              {hasDimensionMismatch && frontDims && backDims && (
                <Alert variant="warning">
                  <AlertTriangle className="w-4 h-4" />
                  <AlertTitle>Dimensi layer tidak sama</AlertTitle>
                  <AlertDescription>
                    Dimensi gambar depan ({frontDims.width}×{frontDims.height} px) berbeda dengan gambar belakang ({backDims.width}×{backDims.height} px). Pastikan ukurannya identik agar presisi di kanvas customer.
                  </AlertDescription>
                </Alert>
              )}

              <div className="relative w-full aspect-[4/5] max-h-72 rounded-md border border-border checkerboard-bg overflow-hidden flex items-center justify-center">
                {backImageUrl && (
                  <img
                    src={backImageUrl}
                    alt="Layer belakang"
                    className="absolute inset-0 w-full h-full object-contain p-3 z-[1]"
                  />
                )}
                {sampleFlower && (
                  <img
                    src={sampleFlower.imageUrl}
                    alt="Sampel bunga"
                    className="relative w-1/2 h-1/2 object-contain z-[2] -translate-y-4 pointer-events-none"
                  />
                )}
                {frontImageUrl && (
                  <img
                    src={frontImageUrl}
                    alt="Layer depan"
                    style={{ opacity: frontLayerOpacity }}
                    className="absolute inset-0 w-full h-full object-contain p-3 z-[3] transition-opacity"
                  />
                )}
                {!backImageUrl && !frontImageUrl && (
                  <span className="text-xs text-muted-foreground text-center px-4">
                    Unggah layer belakang dan depan untuk melihat simulasi buket.
                  </span>
                )}
              </div>

              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-muted-foreground font-medium">
                    Opasitas lapisan depan
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-foreground font-medium tabular-nums">
                      {Math.round(frontLayerOpacity * 100)}% ({frontLayerOpacity.toFixed(2)})
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={frontLayerOpacity === 1}
                      onClick={() =>
                        setValue('frontLayerOpacity', 1, {
                          shouldDirty: true,
                          shouldValidate: true,
                        })
                      }
                      className="h-6 px-1.5 text-[11px] text-muted-foreground hover:text-foreground"
                      title="Reset ke 100%"
                    >
                      <RotateCcw className="w-3 h-3 mr-1" />
                      100%
                    </Button>
                  </div>
                </div>
                <Slider
                  min={0}
                  max={1}
                  step={0.05}
                  value={[frontLayerOpacity]}
                  onValueChange={(vals) =>
                    setValue(
                      'frontLayerOpacity',
                      Number((vals[0] ?? 1).toFixed(2)),
                      { shouldDirty: true, shouldValidate: true }
                    )
                  }
                  aria-label="Opasitas lapisan depan"
                />
                {errors.frontLayerOpacity && (
                  <p className="text-xs text-destructive">{errors.frontLayerOpacity.message}</p>
                )}
              </div>
            </div>

            <Controller
              control={control}
              name="thumbnailUrl"
              render={({ field }) => (
                <ImageUploaderField
                  label="Thumbnail preview gabungan (opsional)"
                  value={field.value}
                  onChange={field.onChange}
                  folder="wrappings"
                  requireTransparentFormat
                  previewAspect="portrait"
                  allowClear
                  helperText="Opsional. Kosongkan jika ingin pratinjau kartu menggabungkan layer belakang dan depan otomatis."
                  error={errors.thumbnailUrl?.message}
                />
              )}
            />

            <div className="flex items-center justify-between gap-3 rounded-md border border-border p-3.5 bg-muted/40">
              <div className="flex-1 min-w-0 pr-2">
                <div className="text-sm font-medium text-foreground">Status aktif wrapping</div>
                <div className="text-xs text-muted-foreground mt-0.5 break-words">
                  Varian aktif langsung tersedia pada kanvas customer.
                </div>
              </div>
              <div className="shrink-0">
                <Controller
                  control={control}
                  name="isActive"
                  render={({ field }) => (
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  )}
                />
              </div>
            </div>
          </div>
        </div>
      </form>
    </ResponsiveFormContainer>
  );
};

import React, { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { useAdmin } from '../../context/AdminContext';
import { CanvasElementAssetType, MediaUploadFolder } from '../../types/admin.types';
import { ImageUploaderField } from '../common/ImageUploaderField';
import { ResponsiveFormContainer } from '../common/ResponsiveFormContainer';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { RupiahInput } from '../ui/rupiah-input';
import { Switch } from '../ui/switch';

const ASSET_TYPE_CONFIG: Record<
  CanvasElementAssetType,
  {
    createTitle: string;
    editTitle: string;
    nameLabel: string;
    namePlaceholder: string;
    imageLabel: string;
    priceLabel: string;
    pricePlaceholder: string;
    defaultPrice: number;
    defaultHeightPx: number;
    uploadFolder: MediaUploadFolder;
    activeHint: string;
    saveErrorFallback: string;
  }
> = {
  flower: {
    createTitle: 'Tambah Aset Bunga',
    editTitle: 'Ubah Aset Bunga',
    nameLabel: 'Nama bunga',
    namePlaceholder: 'Contoh: Mawar Merah',
    imageLabel: 'Gambar bunga utama',
    priceLabel: 'Harga satuan per tangkai',
    pricePlaceholder: 'Rp15.000',
    defaultPrice: 15000,
    defaultHeightPx: 150,
    uploadFolder: 'flowers',
    activeHint: 'Pelanggan hanya dapat memilih bunga yang berstatus aktif.',
    saveErrorFallback: 'Gagal menyimpan aset bunga.',
  },
  filler: {
    createTitle: 'Tambah Aset Filler',
    editTitle: 'Ubah Aset Filler',
    nameLabel: 'Nama filler',
    namePlaceholder: 'Contoh: Baby Breath Putih',
    imageLabel: 'Gambar filler utama',
    priceLabel: 'Harga satuan per tangkai',
    pricePlaceholder: 'Rp10.000',
    defaultPrice: 10000,
    defaultHeightPx: 140,
    uploadFolder: 'fillers',
    activeHint: 'Pelanggan hanya dapat memilih filler yang berstatus aktif.',
    saveErrorFallback: 'Gagal menyimpan aset filler.',
  },
  other: {
    createTitle: 'Tambah Aset Other',
    editTitle: 'Ubah Aset Other',
    nameLabel: 'Nama aksesori atau elemen',
    namePlaceholder: 'Contoh: Pita Satin Pink',
    imageLabel: 'Gambar elemen utama',
    priceLabel: 'Harga satuan per item',
    pricePlaceholder: 'Rp12.000',
    defaultPrice: 12000,
    defaultHeightPx: 120,
    uploadFolder: 'others',
    activeHint: 'Pelanggan hanya dapat memilih elemen pelengkap yang berstatus aktif.',
    saveErrorFallback: 'Gagal menyimpan aset other.',
  },
};

const canvasElementSchema = z.object({
  name: z.string().trim().min(1, 'Nama elemen wajib diisi'),
  imageUrl: z.string().trim().min(1, 'Gambar utama wajib diisi'),
  thumbnailUrl: z.string().trim(),
  unitPrice: z.number({ error: 'Harga wajib berupa angka' }).min(0, 'Harga tidak boleh negatif'),
  defaultHeightPx: z
    .number({ error: 'Tinggi kanvas wajib berupa angka' })
    .min(80, 'Minimal 80 px')
    .max(300, 'Maksimal 300 px')
    .optional(),
  isActive: z.boolean(),
});

type CanvasElementFormValues = z.infer<typeof canvasElementSchema>;

export const FlowerFormModal: React.FC = () => {
  const {
    isFlowerModalOpen,
    flowerModalAssetType,
    editingFlower,
    closeFlowerModal,
    createFlower,
    updateFlower,
    createFiller,
    updateFiller,
    createOther,
    updateOther,
  } = useAdmin();

  const config = ASSET_TYPE_CONFIG[flowerModalAssetType];

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CanvasElementFormValues>({
    resolver: zodResolver(canvasElementSchema),
    defaultValues: {
      name: '',
      imageUrl: '',
      thumbnailUrl: '',
      unitPrice: config.defaultPrice,
      defaultHeightPx: config.defaultHeightPx,
      isActive: true,
    },
  });

  useEffect(() => {
    if (!isFlowerModalOpen) return;
    const currentConfig = ASSET_TYPE_CONFIG[flowerModalAssetType];
    if (editingFlower) {
      reset({
        name: editingFlower.name,
        imageUrl: editingFlower.imageUrl,
        thumbnailUrl: editingFlower.thumbnailUrl || '',
        unitPrice: editingFlower.unitPrice,
        defaultHeightPx: editingFlower.defaultHeightPx ?? currentConfig.defaultHeightPx,
        isActive: editingFlower.isActive,
      });
    } else {
      reset({
        name: '',
        imageUrl: '',
        thumbnailUrl: '',
        unitPrice: currentConfig.defaultPrice,
        defaultHeightPx: currentConfig.defaultHeightPx,
        isActive: true,
      });
    }
  }, [isFlowerModalOpen, flowerModalAssetType, editingFlower, reset]);

  const onSubmit = async (values: CanvasElementFormValues) => {
    try {
      const payload = {
        name: values.name.trim(),
        imageUrl: values.imageUrl.trim(),
        thumbnailUrl: values.thumbnailUrl.trim() || null,
        unitPrice: values.unitPrice,
        defaultHeightPx: values.defaultHeightPx ?? config.defaultHeightPx,
        isActive: values.isActive,
      };

      if (flowerModalAssetType === 'filler') {
        if (editingFlower) {
          await updateFiller(editingFlower.id, payload);
        } else {
          await createFiller(payload);
        }
      } else if (flowerModalAssetType === 'other') {
        if (editingFlower) {
          await updateOther(editingFlower.id, payload);
        } else {
          await createOther(payload);
        }
      } else {
        if (editingFlower) {
          await updateFlower(editingFlower.id, payload);
        } else {
          await createFlower(payload);
        }
      }
      closeFlowerModal();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : config.saveErrorFallback);
    }
  };

  return (
    <ResponsiveFormContainer
      open={isFlowerModalOpen}
      title={editingFlower ? config.editTitle : config.createTitle}
      onClose={closeFlowerModal}
      formId="flower-asset-form"
      submitLabel="Simpan"
      isSubmitting={isSubmitting}
      maxWidthClass="sm:max-w-[560px]"
    >
      <form
        id="flower-asset-form"
        onSubmit={(e) => void handleSubmit(onSubmit)(e)}
        className="w-full min-w-0 space-y-4"
      >
        <div className="space-y-1.5">
          <Label htmlFor="flower-name">{config.nameLabel}</Label>
          <Input
            id="flower-name"
            placeholder={config.namePlaceholder}
            {...register('name')}
          />
          {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
        </div>

        <Controller
          control={control}
          name="imageUrl"
          render={({ field }) => (
            <ImageUploaderField
              label={config.imageLabel}
              value={field.value}
              onChange={field.onChange}
              folder={config.uploadFolder}
              requireTransparentFormat
              previewAspect="square"
              helperText="Gunakan gambar PNG atau WEBP berlatar transparan agar menyatu rapi di kanvas."
              error={errors.imageUrl?.message}
            />
          )}
        />

        <div className="space-y-1.5">
          <Label htmlFor="flower-thumb">URL thumbnail opsional</Label>
          <Input
            id="flower-thumb"
            placeholder="Kosongkan untuk memakai gambar utama"
            {...register('thumbnailUrl')}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full min-w-0">
          <div className="space-y-1.5 min-w-0">
            <Label htmlFor="flower-price">{config.priceLabel}</Label>
            <Controller
              control={control}
              name="unitPrice"
              render={({ field }) => (
                <RupiahInput
                  id="flower-price"
                  value={field.value}
                  onChange={(val) => field.onChange(val ?? 0)}
                  placeholder={config.pricePlaceholder}
                />
              )}
            />
            {errors.unitPrice && (
              <p className="text-xs text-destructive">{errors.unitPrice.message}</p>
            )}
          </div>

          <div className="space-y-1.5 min-w-0">
            <Label htmlFor="flower-height">Tinggi proporsional di kanvas</Label>
            <div className="flex items-center w-full min-w-0">
              <Controller
                control={control}
                name="defaultHeightPx"
                render={({ field }) => (
                  <Input
                    id="flower-height"
                    type="number"
                    min={80}
                    max={300}
                    placeholder={String(config.defaultHeightPx)}
                    className="rounded-r-none tabular-nums"
                    value={field.value ?? ''}
                    onChange={(e) => {
                      const raw = e.target.value;
                      if (raw === '') {
                        field.onChange(undefined);
                      } else {
                        const parsed = Number(raw);
                        field.onChange(Number.isNaN(parsed) ? undefined : parsed);
                      }
                    }}
                  />
                )}
              />
              <span className="h-10 px-3 inline-flex items-center rounded-r-md border border-l-0 border-border bg-muted/50 text-xs sm:text-sm text-muted-foreground shrink-0">
                px
              </span>
            </div>
            {errors.defaultHeightPx && (
              <p className="text-xs text-destructive">{errors.defaultHeightPx.message}</p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-md border border-border p-3.5 bg-muted/40">
          <div className="flex-1 min-w-0 pr-2">
            <div className="text-sm font-medium text-foreground">Tampilkan di kanvas customer</div>
            <div className="text-xs text-muted-foreground mt-0.5 break-words">
              {config.activeHint}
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
      </form>
    </ResponsiveFormContainer>
  );
};

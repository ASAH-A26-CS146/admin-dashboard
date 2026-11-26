import React, { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { useAdmin } from '../../context/AdminContext';
import { ImageUploaderField } from '../common/ImageUploaderField';
import { ResponsiveFormContainer } from '../common/ResponsiveFormContainer';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { RupiahInput } from '../ui/rupiah-input';
import { Switch } from '../ui/switch';

const flowerSchema = z.object({
  name: z.string().trim().min(1, 'Nama bunga wajib diisi'),
  imageUrl: z.string().trim().min(1, 'Gambar bunga utama wajib diisi'),
  thumbnailUrl: z.string().trim(),
  unitPrice: z.number({ error: 'Harga wajib berupa angka' }).min(0, 'Harga tidak boleh negatif'),
  defaultHeightPx: z
    .number({ error: 'Tinggi kanvas wajib berupa angka' })
    .min(80, 'Minimal 80 px')
    .max(300, 'Maksimal 300 px'),
  isActive: z.boolean(),
});

type FlowerFormValues = z.infer<typeof flowerSchema>;

export const FlowerFormModal: React.FC = () => {
  const {
    isFlowerModalOpen,
    editingFlower,
    closeFlowerModal,
    createFlower,
    updateFlower,
  } = useAdmin();

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FlowerFormValues>({
    resolver: zodResolver(flowerSchema),
    defaultValues: {
      name: '',
      imageUrl: '',
      thumbnailUrl: '',
      unitPrice: 15000,
      defaultHeightPx: 150,
      isActive: true,
    },
  });

  useEffect(() => {
    if (!isFlowerModalOpen) return;
    if (editingFlower) {
      reset({
        name: editingFlower.name,
        imageUrl: editingFlower.imageUrl,
        thumbnailUrl: editingFlower.thumbnailUrl || '',
        unitPrice: editingFlower.unitPrice,
        defaultHeightPx: editingFlower.defaultHeightPx,
        isActive: editingFlower.isActive,
      });
    } else {
      reset({
        name: '',
        imageUrl: '',
        thumbnailUrl: '',
        unitPrice: 15000,
        defaultHeightPx: 150,
        isActive: true,
      });
    }
  }, [isFlowerModalOpen, editingFlower, reset]);

  const onSubmit = async (values: FlowerFormValues) => {
    try {
      const payload = {
        name: values.name.trim(),
        imageUrl: values.imageUrl.trim(),
        thumbnailUrl: values.thumbnailUrl.trim() || null,
        unitPrice: values.unitPrice,
        defaultHeightPx: values.defaultHeightPx,
        isActive: values.isActive,
      };

      if (editingFlower) {
        await updateFlower(editingFlower.id, payload);
      } else {
        await createFlower(payload);
      }
      closeFlowerModal();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal menyimpan aset bunga.');
    }
  };

  return (
    <ResponsiveFormContainer
      open={isFlowerModalOpen}
      title={editingFlower ? 'Ubah Aset Bunga' : 'Tambah Aset Bunga'}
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
          <Label htmlFor="flower-name">Nama bunga</Label>
          <Input
            id="flower-name"
            placeholder="Contoh: Mawar Merah"
            {...register('name')}
          />
          {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
        </div>

        <Controller
          control={control}
          name="imageUrl"
          render={({ field }) => (
            <ImageUploaderField
              label="Gambar bunga utama"
              value={field.value}
              onChange={field.onChange}
              folder="flowers"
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
            <Label htmlFor="flower-price">Harga satuan per tangkai</Label>
            <Controller
              control={control}
              name="unitPrice"
              render={({ field }) => (
                <RupiahInput
                  id="flower-price"
                  value={field.value}
                  onChange={(val) => field.onChange(val ?? 0)}
                  placeholder="Rp15.000"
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
              <Input
                id="flower-height"
                type="number"
                min={80}
                max={300}
                className="rounded-r-none tabular-nums"
                {...register('defaultHeightPx', { valueAsNumber: true })}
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
              Pelanggan hanya dapat memilih bunga yang berstatus aktif.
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

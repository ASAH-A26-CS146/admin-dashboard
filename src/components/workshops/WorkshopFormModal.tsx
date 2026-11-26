import React, { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2 } from 'lucide-react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { useAdmin } from '../../context/AdminContext';
import { ImageUploaderField } from '../common/ImageUploaderField';
import { ResponsiveFormContainer } from '../common/ResponsiveFormContainer';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { RupiahInput } from '../ui/rupiah-input';
import { Switch } from '../ui/switch';
import { Textarea } from '../ui/textarea';

const workshopSchema = z.object({
  bannerImageUrl: z.string().trim().min(1, 'Banner kegiatan wajib diisi'),
  title: z.string().trim().min(1, 'Judul kelas wajib diisi'),
  description: z.string().trim().min(1, 'Deskripsi materi wajib diisi'),
  dateLabel: z.string().trim().min(1, 'Tanggal pelaksanaan wajib diisi'),
  timeLabel: z.string().trim().min(1, 'Waktu pelaksanaan wajib diisi'),
  location: z.string().trim().min(1, 'Lokasi penyelenggaraan wajib diisi'),
  price: z
    .number({ error: 'Biaya pendaftaran wajib berupa angka' })
    .min(0, 'Biaya tidak boleh negatif'),
  includes: z
    .array(
      z.object({
        text: z.string().trim().min(1, 'Isi fasilitas peserta'),
      })
    )
    .min(1, 'Minimal tambahkan 1 fasilitas peserta'),
  isActive: z.boolean(),
});

type WorkshopFormValues = z.infer<typeof workshopSchema>;

export const WorkshopFormModal: React.FC = () => {
  const {
    isWorkshopModalOpen,
    editingWorkshop,
    closeWorkshopModal,
    createWorkshop,
    updateWorkshop,
  } = useAdmin();

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<WorkshopFormValues>({
    resolver: zodResolver(workshopSchema),
    defaultValues: {
      bannerImageUrl: '',
      title: '',
      description: '',
      dateLabel: '',
      timeLabel: '',
      location: '',
      price: 275000,
      includes: [{ text: '' }],
      isActive: true,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'includes',
  });

  useEffect(() => {
    if (!isWorkshopModalOpen) return;
    if (editingWorkshop) {
      reset({
        bannerImageUrl: editingWorkshop.bannerImageUrl,
        title: editingWorkshop.title,
        description: editingWorkshop.description,
        dateLabel: editingWorkshop.dateLabel,
        timeLabel: editingWorkshop.timeLabel,
        location: editingWorkshop.location,
        price: editingWorkshop.price,
        includes:
          editingWorkshop.includes.length > 0
            ? editingWorkshop.includes.map((text) => ({ text }))
            : [{ text: '' }],
        isActive: editingWorkshop.isActive,
      });
    } else {
      reset({
        bannerImageUrl: '',
        title: '',
        description: '',
        dateLabel: '',
        timeLabel: '',
        location: 'Studio Bloomcraft, Margonda, Depok',
        price: 275000,
        includes: [{ text: '' }],
        isActive: true,
      });
    }
  }, [isWorkshopModalOpen, editingWorkshop, reset]);

  const onSubmit = async (values: WorkshopFormValues) => {
    try {
      const payload = {
        bannerImageUrl: values.bannerImageUrl.trim(),
        title: values.title.trim(),
        description: values.description.trim(),
        dateLabel: values.dateLabel.trim(),
        timeLabel: values.timeLabel.trim(),
        location: values.location.trim(),
        price: values.price,
        includes: values.includes.map((item) => item.text.trim()).filter(Boolean),
        isActive: values.isActive,
      };

      if (editingWorkshop) {
        await updateWorkshop(editingWorkshop.id, payload);
      } else {
        await createWorkshop(payload);
      }
      closeWorkshopModal();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal menyimpan jadwal workshop.');
    }
  };

  return (
    <ResponsiveFormContainer
      open={isWorkshopModalOpen}
      title={editingWorkshop ? 'Ubah Jadwal Workshop' : 'Tambah Jadwal Workshop'}
      onClose={closeWorkshopModal}
      formId="workshop-session-form"
      submitLabel="Simpan"
      isSubmitting={isSubmitting}
      maxWidthClass="sm:max-w-[640px]"
    >
      <form
        id="workshop-session-form"
        onSubmit={(e) => void handleSubmit(onSubmit)(e)}
        className="w-full min-w-0 space-y-4"
      >
        <Controller
          control={control}
          name="bannerImageUrl"
          render={({ field }) => (
            <ImageUploaderField
              label="Banner kegiatan (rasio 16:9)"
              value={field.value}
              onChange={field.onChange}
              folder="workshops"
              previewAspect="landscape"
              error={errors.bannerImageUrl?.message}
            />
          )}
        />

        <div className="space-y-1.5">
          <Label htmlFor="workshop-title">Judul kelas</Label>
          <Input
            id="workshop-title"
            placeholder="Basic Korean Hand-Tied Bouquet"
            {...register('title')}
          />
          {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="workshop-desc">Deskripsi materi</Label>
          <Textarea
            id="workshop-desc"
            rows={3}
            placeholder="Jelaskan materi yang akan dipelajari peserta selama kelas berlangsung"
            {...register('description')}
          />
          {errors.description && (
            <p className="text-xs text-destructive">{errors.description.message}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full min-w-0">
          <div className="space-y-1.5 min-w-0">
            <Label htmlFor="workshop-date">Tanggal pelaksanaan</Label>
            <Input
              id="workshop-date"
              placeholder="Sabtu, 28 November 2026"
              {...register('dateLabel')}
            />
            {errors.dateLabel && (
              <p className="text-xs text-destructive">{errors.dateLabel.message}</p>
            )}
          </div>

          <div className="space-y-1.5 min-w-0">
            <Label htmlFor="workshop-time">Waktu pelaksanaan</Label>
            <Input
              id="workshop-time"
              placeholder="10.00 - 12.30 WIB"
              {...register('timeLabel')}
            />
            {errors.timeLabel && (
              <p className="text-xs text-destructive">{errors.timeLabel.message}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full min-w-0">
          <div className="space-y-1.5 min-w-0">
            <Label htmlFor="workshop-location">Lokasi penyelenggaraan</Label>
            <Input
              id="workshop-location"
              placeholder="Studio Bloomcraft, Margonda, Depok"
              {...register('location')}
            />
            {errors.location && (
              <p className="text-xs text-destructive">{errors.location.message}</p>
            )}
          </div>

          <div className="space-y-1.5 min-w-0">
            <Label htmlFor="workshop-price">Biaya pendaftaran per peserta</Label>
            <Controller
              control={control}
              name="price"
              render={({ field }) => (
                <RupiahInput
                  id="workshop-price"
                  value={field.value}
                  onChange={(val) => field.onChange(val ?? 0)}
                  placeholder="Rp275.000"
                />
              )}
            />
            {errors.price && <p className="text-xs text-destructive">{errors.price.message}</p>}
          </div>
        </div>

        {/* Fasilitas Peserta (useFieldArray) */}
        <div className="p-3.5 sm:p-4 rounded-md bg-muted/50 border border-border space-y-3 w-full max-w-full min-w-0 overflow-hidden">
          <Label>Fasilitas peserta</Label>

          <div className="space-y-2.5 w-full min-w-0">
            {fields.map((fieldItem, index) => (
              <div key={fieldItem.id} className="space-y-1 w-full min-w-0">
                <div className="flex items-center gap-2 w-full min-w-0 max-w-full">
                  <div className="flex-1 min-w-0">
                    <Input
                      className="w-full"
                      placeholder="Contoh: Bunga segar dan kertas wrapping dibawa pulang"
                      {...register(`includes.${index}.text`)}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={fields.length <= 1}
                    aria-label="Hapus fasilitas"
                    onClick={() => remove(index)}
                    className="shrink-0 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
                {errors.includes?.[index]?.text && (
                  <p className="text-xs text-destructive">{errors.includes[index]?.text?.message}</p>
                )}
              </div>
            ))}
          </div>

          {typeof errors.includes?.message === 'string' && (
            <p className="text-xs text-destructive">{errors.includes.message}</p>
          )}

          <Button
            type="button"
            variant="outline"
            onClick={() => append({ text: '' })}
            className="w-full border-dashed"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah fasilitas</span>
          </Button>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-md border border-border p-3.5 bg-muted/40">
          <div className="flex-1 min-w-0 pr-2">
            <div className="text-sm font-medium text-foreground">Buka pendaftaran kelas</div>
            <div className="text-xs text-muted-foreground mt-0.5 break-words">
              Kelas aktif akan tampil pada halaman Workshop customer.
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

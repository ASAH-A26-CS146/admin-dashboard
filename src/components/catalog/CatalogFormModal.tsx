import React, { useEffect, useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Layers, Plus, Sparkles, Trash2, X } from 'lucide-react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { useAdmin } from '../../context/AdminContext';
import { ApiClientError, BuilderPreset } from '../../types/admin.types';
import { generateSlug } from '../../utils/formatters';
import { ImageUploaderField } from '../common/ImageUploaderField';
import { ResponsiveFormContainer } from '../common/ResponsiveFormContainer';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { RupiahInput } from '../ui/rupiah-input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { Switch } from '../ui/switch';
import { TagInput } from '../ui/tag-input';
import { Textarea } from '../ui/textarea';

const CUSTOM_CATEGORY_VALUE = '__custom__';
const NO_WRAPPING_PRESET_VALUE = '__none__';

const DEFAULT_CATEGORIES = [
  'Kawat Bulu',
  'Wisuda',
  'Romantis',
  'Minimalis',
  'Elegan',
  'Rustic',
  'Spesial',
  'Modern',
  'Mini Bouquet',
  'Playful',
  'Premium',
];

const DEFAULT_Z_INDEX_BY_TYPE: Record<'flower' | 'filler' | 'other', number> = {
  filler: 2,
  flower: 4,
  other: 6,
};

const builderPresetItemSchema = z.object({
  type: z.enum(['flower', 'filler', 'other']),
  assetId: z.string().trim().min(1, 'Pilih aset resmi'),
  x: z.number({ error: 'Koordinat X wajib berupa angka' }),
  y: z.number({ error: 'Koordinat Y wajib berupa angka' }),
  rotation: z.number({ error: 'Rotasi wajib berupa angka' }),
  zIndex: z.number({ error: 'Z-Index wajib berupa angka' }).int('Z-Index harus bilangan bulat'),
});

const catalogSchema = z
  .object({
    imageUrl: z.string().trim().min(1, 'Foto produk wajib diisi'),
    name: z.string().trim().min(1, 'Nama produk wajib diisi'),
    slug: z.string().trim().min(1, 'Slug URL wajib diisi'),
    category: z.string().trim().min(1, 'Kategori wajib dipilih atau diisi'),
    price: z
      .number({ error: 'Harga normal wajib berupa angka' })
      .min(1000, 'Harga normal minimal Rp1.000'),
    discountPrice: z.number().optional(),
    shortDescription: z.string().trim().min(1, 'Deskripsi singkat wajib diisi'),
    description: z.string().trim().min(1, 'Deskripsi lengkap wajib diisi'),
    flowersIncluded: z
      .array(
        z.object({
          name: z.string().trim().min(1, 'Pilih jenis bunga resmi'),
          quantity: z
            .number({ error: 'Isi jumlah' })
            .int('Jumlah harus bilangan bulat')
            .min(1, 'Minimal 1 tangkai'),
        })
      )
      .min(1, 'Minimal tambahkan 1 komposisi bunga'),
    wrappingColor: z.string().trim().min(1, 'Warna wrapping wajib diisi'),
    size: z.string().trim().min(1, 'Estimasi ukuran wajib diisi'),
    occasion: z.array(z.string()).min(1, 'Minimal tambahkan 1 momen acara'),
    tags: z.array(z.string()).min(1, 'Minimal tambahkan 1 kata kunci pencarian'),
    builderPresetWrappingId: z.string(),
    builderPresetItems: z.array(builderPresetItemSchema),
    isActive: z.boolean(),
  })
  .refine(
    (data) =>
      data.discountPrice === undefined ||
      data.discountPrice <= 0 ||
      data.discountPrice < data.price,
    {
      message: 'Harga promo harus lebih rendah dari harga normal',
      path: ['discountPrice'],
    }
  );

type CatalogFormValues = z.infer<typeof catalogSchema>;

export const CatalogFormModal: React.FC = () => {
  const {
    isCatalogModalOpen,
    editingCatalogProduct,
    closeCatalogModal,
    createCatalogProduct,
    updateCatalogProduct,
    catalogProducts,
    flowers,
    fillers,
    others,
    wrappings,
  } = useAdmin();

  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [hasBuilderPreset, setHasBuilderPreset] = useState(false);

  const existingCategories = useMemo(() => {
    const fromData = catalogProducts.map((p) => p.category.trim()).filter(Boolean);
    return Array.from(new Set([...fromData, ...DEFAULT_CATEGORIES]));
  }, [catalogProducts]);

  const flowerOptions = useMemo(() => {
    const activeNames = flowers.filter((f) => f.isActive).map((f) => f.name);
    const inactiveNames = flowers.filter((f) => !f.isActive).map((f) => f.name);
    return Array.from(new Set([...activeNames, ...inactiveNames]));
  }, [flowers]);

  const {
    register,
    control,
    watch,
    setValue,
    setError,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CatalogFormValues>({
    resolver: zodResolver(catalogSchema),
    defaultValues: {
      imageUrl: '',
      name: '',
      slug: '',
      category: 'Romantis',
      price: 200000,
      discountPrice: undefined,
      shortDescription: '',
      description: '',
      flowersIncluded: [{ name: '', quantity: 5 }],
      wrappingColor: '',
      size: 'Medium (tinggi ± 45 cm)',
      occasion: [],
      tags: [],
      builderPresetWrappingId: '',
      builderPresetItems: [],
      isActive: true,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'flowersIncluded',
  });

  const presetItemsArray = useFieldArray({
    control,
    name: 'builderPresetItems',
  });

  const watchedName = watch('name');
  const watchedCategory = watch('category');
  const watchedFlowersIncluded = watch('flowersIncluded');
  const watchedWrappingColor = watch('wrappingColor');
  const watchedPresetWrappingId = watch('builderPresetWrappingId');
  const watchedPresetItems = watch('builderPresetItems');

  useEffect(() => {
    if (!isCatalogModalOpen) return;
    if (editingCatalogProduct) {
      setSlugManuallyEdited(true);
      const isKnownCat = existingCategories.includes(editingCatalogProduct.category);
      setIsCustomCategory(!isKnownCat);
      const existingPreset = editingCatalogProduct.builderPreset;
      const presetActive = Boolean(
        existingPreset &&
          (existingPreset.wrappingId || (existingPreset.items && existingPreset.items.length > 0))
      );
      setHasBuilderPreset(presetActive);

      reset({
        imageUrl: editingCatalogProduct.imageUrl,
        name: editingCatalogProduct.name,
        slug: editingCatalogProduct.slug,
        category: editingCatalogProduct.category,
        price: editingCatalogProduct.price,
        discountPrice: editingCatalogProduct.discountPrice ?? undefined,
        shortDescription: editingCatalogProduct.shortDescription,
        description: editingCatalogProduct.description,
        flowersIncluded:
          editingCatalogProduct.flowersIncluded.length > 0
            ? editingCatalogProduct.flowersIncluded
            : [{ name: flowerOptions[0] || '', quantity: 5 }],
        wrappingColor: editingCatalogProduct.wrappingColor,
        size: editingCatalogProduct.size,
        occasion: editingCatalogProduct.occasion || [],
        tags: editingCatalogProduct.tags || [],
        builderPresetWrappingId: existingPreset?.wrappingId || '',
        builderPresetItems: (existingPreset?.items || []).map((item) => ({
          type: item.type,
          assetId: item.assetId,
          x: item.x,
          y: item.y,
          rotation: typeof item.rotation === 'number' ? item.rotation : 0,
          zIndex:
            typeof item.zIndex === 'number'
              ? Math.round(item.zIndex)
              : DEFAULT_Z_INDEX_BY_TYPE[item.type],
        })),
        isActive: editingCatalogProduct.isActive,
      });
    } else {
      setSlugManuallyEdited(false);
      setIsCustomCategory(false);
      setHasBuilderPreset(false);
      reset({
        imageUrl: '',
        name: '',
        slug: '',
        category: existingCategories[0] || 'Romantis',
        price: 200000,
        discountPrice: undefined,
        shortDescription: '',
        description: '',
        flowersIncluded: [{ name: flowerOptions[0] || '', quantity: 5 }],
        wrappingColor: '',
        size: 'Medium (tinggi ± 45 cm)',
        occasion: [],
        tags: [],
        builderPresetWrappingId: '',
        builderPresetItems: [],
        isActive: true,
      });
    }
  }, [isCatalogModalOpen, editingCatalogProduct, reset, existingCategories, flowerOptions]);

  useEffect(() => {
    if (!slugManuallyEdited && watchedName) {
      setValue('slug', generateSlug(watchedName), { shouldValidate: false });
    }
  }, [watchedName, slugManuallyEdited, setValue]);

  const getAssetsByType = (type: 'flower' | 'filler' | 'other') => {
    if (type === 'filler') return fillers;
    if (type === 'other') return others;
    return flowers;
  };

  const handleAutoGeneratePreset = () => {
    const matchedFlowerAssets: Array<{ assetId: string }> = [];

    for (const row of watchedFlowersIncluded || []) {
      const normalized = row.name.trim().toLowerCase();
      if (!normalized) continue;
      const found = flowers.find((f) => f.name.trim().toLowerCase() === normalized);
      if (!found) continue;
      const count = Math.min(Math.max(1, Math.round(Number(row.quantity) || 1)), 6);
      for (let i = 0; i < count; i += 1) {
        matchedFlowerAssets.push({ assetId: found.id });
      }
    }

    if (matchedFlowerAssets.length === 0) {
      toast.warning(
        'Belum ada bunga di komposisi yang cocok dengan daftar aset bunga resmi.'
      );
      return;
    }

    const capped = matchedFlowerAssets.slice(0, 12);
    const total = capped.length;
    const generatedItems = capped.map((entry, idx) => {
      const ratio = total === 1 ? 0 : (idx / (total - 1)) * 2 - 1; // -1..1
      const x = Math.round(250 + ratio * 70);
      const y = Math.round(175 + Math.abs(ratio) * 28);
      const rotation = Math.round(ratio * 22);
      const zIndex = 3 + (idx % 3); // 3..5
      return {
        type: 'flower' as const,
        assetId: entry.assetId,
        x,
        y,
        rotation,
        zIndex,
      };
    });

    if (!watchedPresetWrappingId && wrappings.length > 0) {
      const colorQuery = (watchedWrappingColor || '').trim().toLowerCase();
      const matchedWrapping =
        wrappings.find((w) => colorQuery && w.name.toLowerCase().includes(colorQuery)) ||
        wrappings.find((w) => w.isActive) ||
        wrappings[0];
      if (matchedWrapping) {
        setValue('builderPresetWrappingId', matchedWrapping.id, { shouldDirty: true });
      }
    }

    setValue('builderPresetItems', generatedItems, { shouldDirty: true, shouldValidate: true });
    setHasBuilderPreset(true);
    toast.success(`Berhasil membuat ${generatedItems.length} item preset dari komposisi bunga.`);
  };

  const handleClearPreset = () => {
    setValue('builderPresetWrappingId', '', { shouldDirty: true });
    setValue('builderPresetItems', [], { shouldDirty: true, shouldValidate: true });
    setHasBuilderPreset(false);
  };

  const onSubmit = async (values: CatalogFormValues) => {
    try {
      let builderPreset: BuilderPreset | null = null;
      if (
        hasBuilderPreset &&
        (values.builderPresetWrappingId || values.builderPresetItems.length > 0)
      ) {
        builderPreset = {
          wrappingId: values.builderPresetWrappingId || null,
          items: values.builderPresetItems.map((item) => ({
            type: item.type,
            assetId: item.assetId,
            x: Number(item.x),
            y: Number(item.y),
            scale: 1,
            rotation: Number(item.rotation) || 0,
            zIndex: Math.round(Number(item.zIndex) || 0),
          })),
        };
      }

      const payload = {
        imageUrl: values.imageUrl.trim(),
        name: values.name.trim(),
        slug: generateSlug(values.slug || values.name),
        category: values.category.trim(),
        price: values.price,
        discountPrice:
          values.discountPrice && values.discountPrice > 0 ? values.discountPrice : null,
        currency: 'IDR' as const,
        shortDescription: values.shortDescription.trim(),
        description: values.description.trim(),
        flowersIncluded: values.flowersIncluded.map((item) => ({
          name: item.name.trim(),
          quantity: Math.max(1, Math.round(Number(item.quantity) || 1)),
        })),
        wrappingColor: values.wrappingColor.trim(),
        size: values.size.trim(),
        occasion: values.occasion.map((o) => o.trim()).filter(Boolean),
        tags: values.tags.map((t) => t.trim()).filter(Boolean),
        builderPreset,
        isActive: values.isActive,
      };

      if (editingCatalogProduct) {
        await updateCatalogProduct(editingCatalogProduct.id, payload);
      } else {
        await createCatalogProduct(payload);
      }
      closeCatalogModal();
    } catch (err) {
      if (err instanceof ApiClientError && err.statusCode === 409) {
        setError('slug', {
          type: 'server',
          message: err.message || 'Slug URL sudah digunakan oleh produk lain.',
        });
      }
      toast.error(err instanceof Error ? err.message : 'Gagal menyimpan produk katalog.');
    }
  };

  return (
    <ResponsiveFormContainer
      open={isCatalogModalOpen}
      title={editingCatalogProduct ? 'Ubah Produk Katalog' : 'Tambah Produk Katalog'}
      onClose={closeCatalogModal}
      formId="catalog-product-form"
      submitLabel="Simpan"
      isSubmitting={isSubmitting}
      maxWidthClass="sm:max-w-[680px]"
    >
      <form
        id="catalog-product-form"
        onSubmit={(e) => void handleSubmit(onSubmit)(e)}
        className="w-full min-w-0 space-y-4"
      >
        <Controller
          control={control}
          name="imageUrl"
          render={({ field }) => (
            <ImageUploaderField
              label="Foto produk"
              value={field.value}
              onChange={field.onChange}
              folder="catalog"
              previewAspect="portrait"
              helperText="Format JPG, PNG, atau WEBP dengan ukuran maksimal 5 MB."
              error={errors.imageUrl?.message}
            />
          )}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full min-w-0">
          <div className="space-y-1.5 min-w-0">
            <Label htmlFor="catalog-name">Nama produk</Label>
            <Input
              id="catalog-name"
              placeholder="Contoh: Blush Rose Elegance"
              {...register('name')}
            />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>

          <div className="space-y-1.5 min-w-0">
            <Label htmlFor="catalog-slug">Slug URL</Label>
            <Input
              id="catalog-slug"
              placeholder="blush-rose-elegance"
              {...register('slug', {
                onChange: () => setSlugManuallyEdited(true),
              })}
            />
            {errors.slug && <p className="text-xs text-destructive">{errors.slug.message}</p>}
          </div>
        </div>

        {/* Kategori */}
        <div className="space-y-1.5 min-w-0">
          <Label>Kategori</Label>
          <Select
            value={isCustomCategory ? CUSTOM_CATEGORY_VALUE : watchedCategory}
            onValueChange={(val) => {
              if (val === CUSTOM_CATEGORY_VALUE) {
                setIsCustomCategory(true);
                setValue('category', '', { shouldValidate: true });
              } else {
                setIsCustomCategory(false);
                setValue('category', val, { shouldValidate: true });
              }
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Pilih kategori" />
            </SelectTrigger>
            <SelectContent>
              {existingCategories.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
              <SelectItem value={CUSTOM_CATEGORY_VALUE}>+ Buat kategori baru</SelectItem>
            </SelectContent>
          </Select>

          {isCustomCategory && (
            <Input
              placeholder="Ketik nama kategori baru"
              className="mt-2"
              {...register('category')}
            />
          )}
          {errors.category && <p className="text-xs text-destructive">{errors.category.message}</p>}
        </div>

        {/* Harga Normal & Promo */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full min-w-0">
          <div className="space-y-1.5 min-w-0">
            <Label htmlFor="catalog-price">Harga normal</Label>
            <Controller
              control={control}
              name="price"
              render={({ field }) => (
                <RupiahInput
                  id="catalog-price"
                  value={field.value}
                  onChange={(val) => field.onChange(val ?? 0)}
                  placeholder="Rp245.000"
                />
              )}
            />
            {errors.price && <p className="text-xs text-destructive">{errors.price.message}</p>}
          </div>

          <div className="space-y-1.5 min-w-0">
            <Label htmlFor="catalog-discount">Harga promo (opsional)</Label>
            <Controller
              control={control}
              name="discountPrice"
              render={({ field }) => (
                <RupiahInput
                  id="catalog-discount"
                  allowEmpty
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Kosongkan jika tidak promo"
                />
              )}
            />
            {errors.discountPrice && (
              <p className="text-xs text-destructive">{errors.discountPrice.message}</p>
            )}
          </div>
        </div>

        {/* Deskripsi */}
        <div className="space-y-1.5">
          <Label htmlFor="catalog-short-desc">Deskripsi singkat</Label>
          <Textarea
            id="catalog-short-desc"
            rows={2}
            placeholder="Ringkasan singkat buket yang tampil di kartu katalog"
            {...register('shortDescription')}
          />
          {errors.shortDescription && (
            <p className="text-xs text-destructive">{errors.shortDescription.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="catalog-desc">Deskripsi lengkap</Label>
          <Textarea
            id="catalog-desc"
            rows={4}
            placeholder="Jelaskan nuansa buket, keunggulan bunga, dan rekomendasi pemberian"
            {...register('description')}
          />
          {errors.description && (
            <p className="text-xs text-destructive">{errors.description.message}</p>
          )}
        </div>

        {/* Komposisi Bunga (Berbasis Aset Bunga Resmi) */}
        <div className="p-3.5 sm:p-4 rounded-md bg-muted/50 border border-border space-y-3 w-full max-w-full min-w-0 overflow-hidden">
          <div className="flex items-center justify-between gap-2">
            <div>
              <Label>Komposisi tangkai bunga</Label>
              <p className="text-xs text-muted-foreground mt-0.5">
                Pilih dari daftar aset bunga resmi agar sinkron dengan 2D Builder dan AI.
              </p>
            </div>
          </div>

          {flowerOptions.length === 0 && (
            <p className="text-xs text-destructive">
              Belum ada aset bunga resmi. Tambahkan minimal 1 aset bunga di menu Aset Kanvas terlebih dahulu.
            </p>
          )}

          <div className="space-y-2.5 w-full min-w-0">
            {fields.map((fieldItem, index) => (
              <div key={fieldItem.id} className="space-y-1 w-full min-w-0">
                <div className="flex items-center gap-2 w-full min-w-0 max-w-full">
                  <div className="flex-1 min-w-0">
                    <Controller
                      control={control}
                      name={`flowersIncluded.${index}.name`}
                      render={({ field }) => {
                        const options =
                          field.value && !flowerOptions.includes(field.value)
                            ? [field.value, ...flowerOptions]
                            : flowerOptions;
                        return (
                          <Select value={field.value} onValueChange={field.onChange}>
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Pilih bunga resmi" />
                            </SelectTrigger>
                            <SelectContent>
                              {options.map((name) => (
                                <SelectItem key={name} value={name}>
                                  {name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        );
                      }}
                    />
                  </div>
                  <Input
                    type="number"
                    min={1}
                    step={1}
                    aria-label="Jumlah tangkai"
                    className="w-20 sm:w-24 shrink-0 tabular-nums"
                    {...register(`flowersIncluded.${index}.quantity`, {
                      valueAsNumber: true,
                    })}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={fields.length <= 1}
                    aria-label="Hapus baris bunga"
                    onClick={() => remove(index)}
                    className="shrink-0 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
                {errors.flowersIncluded?.[index]?.name && (
                  <p className="text-xs text-destructive">
                    {errors.flowersIncluded[index]?.name?.message}
                  </p>
                )}
                {errors.flowersIncluded?.[index]?.quantity && (
                  <p className="text-xs text-destructive">
                    {errors.flowersIncluded[index]?.quantity?.message}
                  </p>
                )}
              </div>
            ))}
          </div>

          {typeof errors.flowersIncluded?.message === 'string' && (
            <p className="text-xs text-destructive">{errors.flowersIncluded.message}</p>
          )}

          <Button
            type="button"
            variant="outline"
            onClick={() => append({ name: flowerOptions[0] || '', quantity: 3 })}
            className="w-full border-dashed"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah jenis bunga</span>
          </Button>
        </div>

        {/* Konfigurasi 2D Builder Preset (Opsional / Nullable) */}
        <div className="p-3.5 sm:p-4 rounded-md bg-muted/50 border border-border space-y-3 w-full max-w-full min-w-0 overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-primary shrink-0" />
                <Label>2D Builder Preset (opsional)</Label>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Susunan aset resmi agar pelanggan dapat langsung membuka dan memodifikasi buket ini di kanvas 2D.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAutoGeneratePreset}
                className="h-8 text-xs whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5 text-primary" />
                <span>Auto-generate</span>
              </Button>
              {hasBuilderPreset ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleClearPreset}
                  className="h-8 text-xs text-muted-foreground hover:text-destructive whitespace-nowrap"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Kosongkan</span>
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setHasBuilderPreset(true)}
                  className="h-8 text-xs whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Atur preset</span>
                </Button>
              )}
            </div>
          </div>

          {!hasBuilderPreset ? (
            <p className="text-xs text-muted-foreground bg-card/70 border border-dashed border-border rounded-md px-3 py-2.5">
              Preset kanvas belum diaktifkan (`null`). Klik <strong>Auto-generate</strong> dari komposisi bunga atau <strong>Atur preset</strong> untuk menyusun secara manual.
            </p>
          ) : (
            <div className="space-y-3 pt-1">
              <div className="space-y-1.5">
                <Label>Wrapping preset</Label>
                <Select
                  value={watchedPresetWrappingId || NO_WRAPPING_PRESET_VALUE}
                  onValueChange={(val) =>
                    setValue(
                      'builderPresetWrappingId',
                      val === NO_WRAPPING_PRESET_VALUE ? '' : val,
                      { shouldDirty: true }
                    )
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih varian wrapping resmi" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NO_WRAPPING_PRESET_VALUE}>
                      Tanpa wrapping preset
                    </SelectItem>
                    {wrappings.map((w) => (
                      <SelectItem key={w.id} value={w.id}>
                        {w.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs text-muted-foreground">
                    Item kanvas ({presetItemsArray.fields.length})
                  </Label>
                </div>

                {presetItemsArray.fields.map((itemField, index) => {
                  const currentType = watchedPresetItems?.[index]?.type || 'flower';
                  const assetChoices = getAssetsByType(currentType);
                  return (
                    <div
                      key={itemField.id}
                      className="p-3 rounded-md bg-card border border-border space-y-2.5 w-full min-w-0"
                    >
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 min-w-0">
                        <div className="w-full sm:w-32 shrink-0">
                          <Controller
                            control={control}
                            name={`builderPresetItems.${index}.type`}
                            render={({ field }) => (
                              <Select
                                value={field.value}
                                onValueChange={(nextType: 'flower' | 'filler' | 'other') => {
                                  field.onChange(nextType);
                                  const nextAssets = getAssetsByType(nextType);
                                  setValue(
                                    `builderPresetItems.${index}.assetId`,
                                    nextAssets[0]?.id || '',
                                    { shouldDirty: true, shouldValidate: true }
                                  );
                                  setValue(
                                    `builderPresetItems.${index}.zIndex`,
                                    DEFAULT_Z_INDEX_BY_TYPE[nextType],
                                    { shouldDirty: true }
                                  );
                                }}
                              >
                                <SelectTrigger className="w-full">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="flower">Bunga</SelectItem>
                                  <SelectItem value="filler">Filler</SelectItem>
                                  <SelectItem value="other">Others</SelectItem>
                                </SelectContent>
                              </Select>
                            )}
                          />
                        </div>

                        <div className="flex-1 min-w-0">
                          <Controller
                            control={control}
                            name={`builderPresetItems.${index}.assetId`}
                            render={({ field }) => (
                              <Select value={field.value} onValueChange={field.onChange}>
                                <SelectTrigger className="w-full">
                                  <SelectValue placeholder="Pilih aset resmi" />
                                </SelectTrigger>
                                <SelectContent>
                                  {assetChoices.map((asset) => (
                                    <SelectItem key={asset.id} value={asset.id}>
                                      {asset.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          />
                        </div>

                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label="Hapus item preset"
                          onClick={() => presetItemsArray.remove(index)}
                          className="shrink-0 self-end sm:self-auto text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <div className="space-y-1">
                          <Label className="text-[11px] text-muted-foreground font-normal">X</Label>
                          <Input
                            type="number"
                            className="h-8 text-xs tabular-nums"
                            {...register(`builderPresetItems.${index}.x`, { valueAsNumber: true })}
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-[11px] text-muted-foreground font-normal">Y</Label>
                          <Input
                            type="number"
                            className="h-8 text-xs tabular-nums"
                            {...register(`builderPresetItems.${index}.y`, { valueAsNumber: true })}
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-[11px] text-muted-foreground font-normal">
                            Rotasi
                          </Label>
                          <Input
                            type="number"
                            className="h-8 text-xs tabular-nums"
                            {...register(`builderPresetItems.${index}.rotation`, {
                              valueAsNumber: true,
                            })}
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-[11px] text-muted-foreground font-normal">
                            Z-Index
                          </Label>
                          <Input
                            type="number"
                            step={1}
                            className="h-8 text-xs tabular-nums"
                            {...register(`builderPresetItems.${index}.zIndex`, {
                              valueAsNumber: true,
                            })}
                          />
                        </div>
                      </div>

                      {(errors.builderPresetItems?.[index]?.assetId ||
                        errors.builderPresetItems?.[index]?.zIndex) && (
                        <p className="text-xs text-destructive">
                          {errors.builderPresetItems[index]?.assetId?.message ||
                            errors.builderPresetItems[index]?.zIndex?.message}
                        </p>
                      )}
                    </div>
                  );
                })}

                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    presetItemsArray.append({
                      type: 'flower',
                      assetId: flowers[0]?.id || '',
                      x: 250,
                      y: 200,
                      rotation: 0,
                      zIndex: 4,
                    })
                  }
                  className="w-full border-dashed"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah item kanvas</span>
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Warna Wrapping & Estimasi Ukuran */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full min-w-0">
          <div className="space-y-1.5 min-w-0">
            <Label htmlFor="catalog-wrapping">Warna wrapping</Label>
            <Input
              id="catalog-wrapping"
              placeholder="Contoh: Soft Pink"
              {...register('wrappingColor')}
            />
            {errors.wrappingColor && (
              <p className="text-xs text-destructive">{errors.wrappingColor.message}</p>
            )}
          </div>

          <div className="space-y-1.5 min-w-0">
            <Label htmlFor="catalog-size">Estimasi ukuran</Label>
            <Input
              id="catalog-size"
              placeholder="Medium (tinggi ± 45 cm)"
              {...register('size')}
            />
            {errors.size && <p className="text-xs text-destructive">{errors.size.message}</p>}
          </div>
        </div>

        {/* Momen Acara & Kata Kunci ChatBot */}
        <div className="space-y-1.5">
          <Label htmlFor="catalog-occasion">Momen acara</Label>
          <Controller
            control={control}
            name="occasion"
            render={({ field }) => (
              <TagInput
                id="catalog-occasion"
                value={field.value}
                onChange={field.onChange}
                placeholder="Ketik momen (misal: Anniversary, Wisuda) lalu Enter"
              />
            )}
          />
          {errors.occasion && (
            <p className="text-xs text-destructive">{errors.occasion.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="catalog-tags">Kata kunci pencarian ChatBot</Label>
          <Controller
            control={control}
            name="tags"
            render={({ field }) => (
              <TagInput
                id="catalog-tags"
                value={field.value}
                onChange={field.onChange}
                placeholder="Ketik kata kunci (misal: mawar, pastel, elegan) lalu Enter"
              />
            )}
          />
          {errors.tags && <p className="text-xs text-destructive">{errors.tags.message}</p>}
        </div>

        <div className="flex items-center justify-between gap-3 rounded-md border border-border p-3.5 bg-muted/40">
          <div className="flex-1 min-w-0 pr-2">
            <div className="text-sm font-medium text-foreground">Tampilkan di katalog</div>
            <div className="text-xs text-muted-foreground mt-0.5 break-words">
              Produk aktif akan tampil di halaman Katalog dan rekomendasi AI.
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

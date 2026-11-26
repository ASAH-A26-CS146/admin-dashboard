import React, { useEffect, useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2 } from 'lucide-react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { useAdmin } from '../../context/AdminContext';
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
          name: z.string().trim().min(1, 'Pilih jenis bunga'),
          quantity: z.number({ error: 'Isi jumlah' }).min(1, 'Minimal 1 tangkai'),
        })
      )
      .min(1, 'Minimal tambahkan 1 komposisi bunga'),
    wrappingColor: z.string().trim().min(1, 'Warna wrapping wajib diisi'),
    size: z.string().trim().min(1, 'Estimasi ukuran wajib diisi'),
    occasion: z.array(z.string()).min(1, 'Minimal tambahkan 1 momen acara'),
    tags: z.array(z.string()).min(1, 'Minimal tambahkan 1 kata kunci pencarian'),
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
  } = useAdmin();

  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);

  const existingCategories = useMemo(() => {
    const defaults = ['Romantis', 'Wisuda', 'Ucapan Selamat', 'Luxury'];
    const fromData = catalogProducts.map((p) => p.category.trim()).filter(Boolean);
    return Array.from(new Set([...defaults, ...fromData]));
  }, [catalogProducts]);

  const flowerOptions = useMemo(() => {
    const activeNames = flowers.filter((f) => f.isActive).map((f) => f.name);
    const allNames = flowers.map((f) => f.name);
    return Array.from(new Set(activeNames.length > 0 ? activeNames : allNames));
  }, [flowers]);

  const {
    register,
    control,
    watch,
    setValue,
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
      isActive: true,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'flowersIncluded',
  });

  const watchedName = watch('name');
  const watchedCategory = watch('category');

  useEffect(() => {
    if (!isCatalogModalOpen) return;
    if (editingCatalogProduct) {
      setSlugManuallyEdited(true);
      const isKnownCat = existingCategories.includes(editingCatalogProduct.category);
      setIsCustomCategory(!isKnownCat);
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
        isActive: editingCatalogProduct.isActive,
      });
    } else {
      setSlugManuallyEdited(false);
      setIsCustomCategory(false);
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
        isActive: true,
      });
    }
  }, [isCatalogModalOpen, editingCatalogProduct, reset, existingCategories, flowerOptions]);

  useEffect(() => {
    if (!slugManuallyEdited && watchedName) {
      setValue('slug', generateSlug(watchedName), { shouldValidate: false });
    }
  }, [watchedName, slugManuallyEdited, setValue]);

  const onSubmit = async (values: CatalogFormValues) => {
    try {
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
          quantity: Number(item.quantity) || 1,
        })),
        wrappingColor: values.wrappingColor.trim(),
        size: values.size.trim(),
        occasion: values.occasion.map((o) => o.trim()).filter(Boolean),
        tags: values.tags.map((t) => t.trim()).filter(Boolean),
        isActive: values.isActive,
      };

      if (editingCatalogProduct) {
        await updateCatalogProduct(editingCatalogProduct.id, payload);
      } else {
        await createCatalogProduct(payload);
      }
      closeCatalogModal();
    } catch (err) {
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
      maxWidthClass="sm:max-w-[640px]"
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

        {/* Komposisi Bunga (useFieldArray) */}
        <div className="p-3.5 sm:p-4 rounded-md bg-muted/50 border border-border space-y-3 w-full max-w-full min-w-0 overflow-hidden">
          <div className="flex items-center justify-between gap-2">
            <Label>Komposisi tangkai bunga</Label>
          </div>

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
                              <SelectValue placeholder="Pilih bunga" />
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

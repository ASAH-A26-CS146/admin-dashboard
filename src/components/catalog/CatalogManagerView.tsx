import React, { useMemo, useState } from 'react';
import { Layers, Pencil, Search, Trash2 } from 'lucide-react';
import { AMBIENT_MEDIA } from '../../config/ambientMedia';
import { useAdmin } from '../../context/AdminContext';
import { cn } from '../../lib/utils';
import { KatalogProduct } from '../../types/admin.types';
import { formatRupiah } from '../../utils/formatters';
import { ConfirmDeleteDialog } from '../common/ConfirmDeleteDialog';
import { EmptyOrErrorState } from '../common/EmptyOrErrorState';
import { PageContextBanner } from '../common/PageContextBanner';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Input } from '../ui/input';
import { Switch } from '../ui/switch';

export const CatalogManagerView: React.FC = () => {
  const {
    catalogProducts,
    isLoadingData,
    dataError,
    refreshAllData,
    openCreateCatalogModal,
    openEditCatalogModal,
    toggleCatalogProductStatus,
    deleteCatalogProduct,
  } = useAdmin();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<KatalogProduct | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(catalogProducts.map((p) => p.category.trim()).filter(Boolean))
    );
    return ['Semua', ...unique];
  }, [catalogProducts]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return catalogProducts.filter((product) => {
      const matchCategory =
        selectedCategory === 'Semua' || product.category === selectedCategory;
      if (!matchCategory) return false;
      if (!query) return true;
      const inName = product.name.toLowerCase().includes(query);
      const inCategory = product.category.toLowerCase().includes(query);
      const inTags = product.tags.some((t) => t.toLowerCase().includes(query));
      return inName || inCategory || inTags;
    });
  }, [catalogProducts, searchQuery, selectedCategory]);

  const handleToggle = async (product: KatalogProduct, nextChecked: boolean) => {
    setTogglingId(product.id);
    try {
      await toggleCatalogProductStatus(product.id, nextChecked);
    } finally {
      setTogglingId(null);
    }
  };

  if (isLoadingData && catalogProducts.length === 0) {
    return <EmptyOrErrorState mode="loading" skeletonCount={4} />;
  }

  if (dataError && catalogProducts.length === 0) {
    return (
      <EmptyOrErrorState
        mode="error"
        title="Gagal memuat katalog produk"
        description={dataError}
        actionLabel="Coba lagi"
        onAction={() => void refreshAllData()}
      />
    );
  }

  return (
    <div className="w-full max-w-6xl min-w-0 space-y-4">
      <PageContextBanner
        imageUrl={AMBIENT_MEDIA.greetingBanner}
        title="Koleksi Buket Siap Pesan"
        subtitle="Atur foto rangkaian, harga promo, dan komposisi bunga yang tampil di katalog serta rekomendasi chat."
      />

      {/* Bar Pencarian & Filter Kategori Terisolasi */}
      <div className="space-y-3 w-full min-w-0">
        <div className="relative max-w-md w-full min-w-0">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama produk atau tag..."
            className="pl-9"
          />
        </div>

        <div className="w-full max-w-full min-w-0 overflow-hidden">
          <div className="flex items-center gap-2 w-full max-w-full overflow-x-auto overscroll-x-contain no-scrollbar py-1">
            {categories.map((category) => {
              const isSelected = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={cn(
                    'shrink-0 whitespace-nowrap h-9 px-3.5 rounded-md text-xs sm:text-sm font-medium border transition-colors',
                    isSelected
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-card text-foreground/80 border-border hover:bg-muted'
                  )}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <EmptyOrErrorState
          mode="empty"
          title={
            searchQuery || selectedCategory !== 'Semua'
              ? 'Produk katalog tidak ditemukan'
              : 'Belum ada produk katalog'
          }
          description={
            searchQuery || selectedCategory !== 'Semua'
              ? 'Coba ubah filter kategori atau kata kunci pencarian.'
              : 'Tambahkan produk buket siap pesan agar tampil di katalog dan rekomendasi ChatBot.'
          }
          actionLabel={
            searchQuery || selectedCategory !== 'Semua' ? undefined : 'Tambah produk'
          }
          onAction={
            searchQuery || selectedCategory !== 'Semua' ? undefined : openCreateCatalogModal
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 w-full min-w-0">
          {filteredProducts.map((product) => {
            const hasPromo =
              typeof product.discountPrice === 'number' &&
              product.discountPrice > 0 &&
              product.discountPrice < product.price;
            const totalStems = product.flowersIncluded.reduce(
              (sum, item) => sum + item.quantity,
              0
            );

            return (
              <Card
                key={product.id}
                className="p-4 sm:p-5 h-full flex flex-col justify-between overflow-hidden min-w-0"
              >
                <div className="min-w-0">
                  <div className="aspect-[4/5] w-full rounded-md bg-muted overflow-hidden border border-border">
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>

                  <p className="text-xs text-muted-foreground truncate mt-3">{product.category}</p>

                  <h3 className="text-[15px] font-semibold text-foreground line-clamp-2 break-words leading-snug mt-0.5">
                    {product.name}
                  </h3>

                  <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 tabular-nums min-w-0">
                    <span className="text-sm sm:text-[15px] font-semibold text-foreground whitespace-nowrap">
                      {formatRupiah(hasPromo ? product.discountPrice! : product.price)}
                    </span>
                    {hasPromo && (
                      <span className="text-xs text-muted-foreground line-through whitespace-nowrap">
                        {formatRupiah(product.price)}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-muted-foreground mt-1.5 tabular-nums">
                    {totalStems} tangkai ({product.flowersIncluded.length} jenis bunga)
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    {product.builderPreset &&
                    (product.builderPreset.wrappingId ||
                      product.builderPreset.items.length > 0) ? (
                      <Badge
                        variant="secondary"
                        className="text-[11px] font-medium gap-1 bg-accent/15 text-accent border-transparent"
                      >
                        <Layers className="w-3 h-3" />
                        <span>Preset 2D ({product.builderPreset.items.length} item)</span>
                      </Badge>
                    ) : (
                      <Badge
                        variant="outline"
                        className="text-[11px] font-normal text-muted-foreground"
                      >
                        Belum ada preset 2D
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 mt-3 border-t border-border min-w-0">
                  <div className="min-w-0 flex items-center gap-2">
                    <Switch
                      checked={product.isActive}
                      disabled={togglingId === product.id}
                      onCheckedChange={(checked) => void handleToggle(product, checked)}
                      aria-label={`Status aktif ${product.name}`}
                    />
                    <span className="text-xs text-muted-foreground truncate">
                      {product.isActive ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </div>

                  <div className="shrink-0 flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => openEditCatalogModal(product)}
                      className="whitespace-nowrap px-2.5"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Ubah</span>
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Hapus ${product.name}`}
                      onClick={() => setPendingDelete(product)}
                      className="h-9 w-9 text-muted-foreground hover:text-destructive hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <ConfirmDeleteDialog
        open={Boolean(pendingDelete)}
        title="Hapus produk katalog ini?"
        description={
          pendingDelete
            ? `Produk "${pendingDelete.name}" akan dihapus permanen dari katalog dan rekomendasi AI.`
            : ''
        }
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        onConfirm={async () => {
          if (pendingDelete) {
            await deleteCatalogProduct(pendingDelete.id);
          }
        }}
      />
    </div>
  );
};

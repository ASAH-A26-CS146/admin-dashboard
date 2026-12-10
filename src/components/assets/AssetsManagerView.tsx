import React, { useMemo, useState } from 'react';
import { Pencil, Search, Trash2 } from 'lucide-react';
import { AMBIENT_MEDIA } from '../../config/ambientMedia';
import { useAdmin } from '../../context/AdminContext';
import {
  AssetsSubTab,
  FillerAssetItem,
  FlowerAssetItem,
  OtherAssetItem,
  WrappingAssetItem,
} from '../../types/admin.types';
import { formatRupiah } from '../../utils/formatters';
import { ConfirmDeleteDialog } from '../common/ConfirmDeleteDialog';
import { EmptyOrErrorState } from '../common/EmptyOrErrorState';
import { PageContextBanner } from '../common/PageContextBanner';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Input } from '../ui/input';
import { Switch } from '../ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';

export const AssetsManagerView: React.FC = () => {
  const {
    assetsSubTab,
    setAssetsSubTab,
    flowers,
    fillers,
    others,
    wrappings,
    isLoadingData,
    dataError,
    refreshAllData,
    openCreateFlowerModal,
    openEditFlowerModal,
    toggleFlowerStatus,
    deleteFlower,
    openCreateFillerModal,
    openEditFillerModal,
    toggleFillerStatus,
    deleteFiller,
    openCreateOtherModal,
    openEditOtherModal,
    toggleOtherStatus,
    deleteOther,
    openCreateWrappingModal,
    openEditWrappingModal,
    toggleWrappingStatus,
    deleteWrapping,
  } = useAdmin();

  const [flowerSearch, setFlowerSearch] = useState('');
  const [fillerSearch, setFillerSearch] = useState('');
  const [otherSearch, setOtherSearch] = useState('');
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [pendingDeleteFlower, setPendingDeleteFlower] = useState<FlowerAssetItem | null>(null);
  const [pendingDeleteFiller, setPendingDeleteFiller] = useState<FillerAssetItem | null>(null);
  const [pendingDeleteOther, setPendingDeleteOther] = useState<OtherAssetItem | null>(null);
  const [pendingDeleteWrapping, setPendingDeleteWrapping] = useState<WrappingAssetItem | null>(null);

  const filteredFlowers = useMemo(() => {
    const query = flowerSearch.trim().toLowerCase();
    if (!query) return flowers;
    return flowers.filter((item) => item.name.toLowerCase().includes(query));
  }, [flowers, flowerSearch]);

  const filteredFillers = useMemo(() => {
    const query = fillerSearch.trim().toLowerCase();
    if (!query) return fillers;
    return fillers.filter((item) => item.name.toLowerCase().includes(query));
  }, [fillers, fillerSearch]);

  const filteredOthers = useMemo(() => {
    const query = otherSearch.trim().toLowerCase();
    if (!query) return others;
    return others.filter((item) => item.name.toLowerCase().includes(query));
  }, [others, otherSearch]);

  const handleToggleFlower = async (flower: FlowerAssetItem, nextChecked: boolean) => {
    setTogglingId(flower.id);
    try {
      await toggleFlowerStatus(flower.id, nextChecked);
    } finally {
      setTogglingId(null);
    }
  };

  const handleToggleFiller = async (filler: FillerAssetItem, nextChecked: boolean) => {
    setTogglingId(filler.id);
    try {
      await toggleFillerStatus(filler.id, nextChecked);
    } finally {
      setTogglingId(null);
    }
  };

  const handleToggleOther = async (other: OtherAssetItem, nextChecked: boolean) => {
    setTogglingId(other.id);
    try {
      await toggleOtherStatus(other.id, nextChecked);
    } finally {
      setTogglingId(null);
    }
  };

  const handleToggleWrapping = async (wrapping: WrappingAssetItem, nextChecked: boolean) => {
    setTogglingId(wrapping.id);
    try {
      await toggleWrappingStatus(wrapping.id, nextChecked);
    } finally {
      setTogglingId(null);
    }
  };

  const isEmptyAll =
    flowers.length === 0 &&
    fillers.length === 0 &&
    others.length === 0 &&
    wrappings.length === 0;

  if (isLoadingData && isEmptyAll) {
    return <EmptyOrErrorState mode="loading" skeletonCount={4} />;
  }

  if (dataError && isEmptyAll) {
    return (
      <EmptyOrErrorState
        mode="error"
        title="Gagal memuat aset kanvas"
        description={dataError}
        actionLabel="Coba lagi"
        onAction={() => void refreshAllData()}
      />
    );
  }

  return (
    <div className="w-full max-w-6xl min-w-0 space-y-4">
      <PageContextBanner
        imageUrl={AMBIENT_MEDIA.catalogAndAssetsBanner}
        title="Elemen Kanvas Buket"
        subtitle="Kelola stok bunga, fillers, aksesori pelengkap, dan lapisan kertas wrapping untuk kanvas pelanggan."
      />

      <div className="w-full max-w-full min-w-0 overflow-hidden">
        <Tabs
          value={assetsSubTab}
          onValueChange={(value) => setAssetsSubTab(value as AssetsSubTab)}
          className="w-full min-w-0"
        >
          <div className="w-full max-w-full min-w-0 overflow-hidden">
            <TabsList className="w-full sm:w-auto max-w-full overflow-x-auto no-scrollbar justify-start">
              <TabsTrigger value="flowers" className="shrink-0 whitespace-nowrap tabular-nums">
                Bunga ({flowers.length})
              </TabsTrigger>
              <TabsTrigger value="fillers" className="shrink-0 whitespace-nowrap tabular-nums">
                Fillers ({fillers.length})
              </TabsTrigger>
              <TabsTrigger value="others" className="shrink-0 whitespace-nowrap tabular-nums">
                Others ({others.length})
              </TabsTrigger>
              <TabsTrigger value="wrappings" className="shrink-0 whitespace-nowrap tabular-nums">
                Wrapping ({wrappings.length})
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Sub-Tab 1: Aset Bunga */}
          <TabsContent value="flowers" className="mt-4 space-y-4 min-w-0">
            <div className="relative max-w-md w-full min-w-0">
              <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                type="text"
                value={flowerSearch}
                onChange={(e) => setFlowerSearch(e.target.value)}
                placeholder="Cari nama bunga..."
                className="pl-9"
              />
            </div>

            {filteredFlowers.length === 0 ? (
              <EmptyOrErrorState
                mode="empty"
                title={flowerSearch ? 'Bunga tidak ditemukan' : 'Belum ada aset bunga'}
                description={
                  flowerSearch
                    ? 'Coba ubah kata kunci pencarian Anda.'
                    : 'Tambahkan gambar bunga PNG atau WEBP transparan untuk kanvas customer.'
                }
                actionLabel={flowerSearch ? undefined : 'Tambah bunga'}
                onAction={flowerSearch ? undefined : openCreateFlowerModal}
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 w-full min-w-0">
                {filteredFlowers.map((flower) => (
                  <Card
                    key={flower.id}
                    className="p-4 sm:p-5 h-full flex flex-col justify-between overflow-hidden min-w-0"
                  >
                    <div className="min-w-0">
                      <div className="aspect-square w-full checkerboard-bg rounded-md overflow-hidden border border-border flex items-center justify-center p-3">
                        <img
                          src={flower.thumbnailUrl || flower.imageUrl}
                          alt={flower.name}
                          className="w-full h-full object-contain"
                          loading="lazy"
                        />
                      </div>

                      <h3 className="text-[15px] font-semibold text-foreground line-clamp-2 break-words leading-snug mt-3">
                        {flower.name}
                      </h3>

                      <div className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 min-w-0">
                        <span className="text-sm sm:text-[15px] font-semibold text-foreground tabular-nums whitespace-nowrap">
                          {formatRupiah(flower.unitPrice)}
                        </span>
                        <span className="text-xs text-muted-foreground">per tangkai</span>
                      </div>

                      <p className="text-xs text-muted-foreground mt-1 tabular-nums">
                        Tinggi {flower.defaultHeightPx} px
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-3 mt-3 border-t border-border min-w-0">
                      <div className="min-w-0 flex items-center gap-2">
                        <Switch
                          checked={flower.isActive}
                          disabled={togglingId === flower.id}
                          onCheckedChange={(checked) => void handleToggleFlower(flower, checked)}
                          aria-label={`Status aktif ${flower.name}`}
                        />
                        <span className="text-xs text-muted-foreground truncate">
                          {flower.isActive ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </div>

                      <div className="shrink-0 flex items-center gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openEditFlowerModal(flower)}
                          className="whitespace-nowrap px-2.5"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Ubah</span>
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Hapus ${flower.name}`}
                          onClick={() => setPendingDeleteFlower(flower)}
                          className="h-9 w-9 text-muted-foreground hover:text-destructive hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Sub-Tab 2: Aset Fillers */}
          <TabsContent value="fillers" className="mt-4 space-y-4 min-w-0">
            <div className="relative max-w-md w-full min-w-0">
              <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                type="text"
                value={fillerSearch}
                onChange={(e) => setFillerSearch(e.target.value)}
                placeholder="Cari nama filler..."
                className="pl-9"
              />
            </div>

            {filteredFillers.length === 0 ? (
              <EmptyOrErrorState
                mode="empty"
                title={fillerSearch ? 'Filler tidak ditemukan' : 'Belum ada aset filler'}
                description={
                  fillerSearch
                    ? 'Coba ubah kata kunci pencarian Anda.'
                    : 'Tambahkan gambar daun atau bunga filler PNG/WEBP transparan untuk memperkaya buket.'
                }
                actionLabel={fillerSearch ? undefined : 'Tambah filler'}
                onAction={fillerSearch ? undefined : openCreateFillerModal}
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 w-full min-w-0">
                {filteredFillers.map((filler) => (
                  <Card
                    key={filler.id}
                    className="p-4 sm:p-5 h-full flex flex-col justify-between overflow-hidden min-w-0"
                  >
                    <div className="min-w-0">
                      <div className="aspect-square w-full checkerboard-bg rounded-md overflow-hidden border border-border flex items-center justify-center p-3">
                        <img
                          src={filler.thumbnailUrl || filler.imageUrl}
                          alt={filler.name}
                          className="w-full h-full object-contain"
                          loading="lazy"
                        />
                      </div>

                      <h3 className="text-[15px] font-semibold text-foreground line-clamp-2 break-words leading-snug mt-3">
                        {filler.name}
                      </h3>

                      <div className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 min-w-0">
                        <span className="text-sm sm:text-[15px] font-semibold text-foreground tabular-nums whitespace-nowrap">
                          {formatRupiah(filler.unitPrice)}
                        </span>
                        <span className="text-xs text-muted-foreground">per tangkai</span>
                      </div>

                      <p className="text-xs text-muted-foreground mt-1 tabular-nums">
                        Tinggi {filler.defaultHeightPx ?? 140} px
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-3 mt-3 border-t border-border min-w-0">
                      <div className="min-w-0 flex items-center gap-2">
                        <Switch
                          checked={filler.isActive}
                          disabled={togglingId === filler.id}
                          onCheckedChange={(checked) => void handleToggleFiller(filler, checked)}
                          aria-label={`Status aktif ${filler.name}`}
                        />
                        <span className="text-xs text-muted-foreground truncate">
                          {filler.isActive ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </div>

                      <div className="shrink-0 flex items-center gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openEditFillerModal(filler)}
                          className="whitespace-nowrap px-2.5"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Ubah</span>
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Hapus ${filler.name}`}
                          onClick={() => setPendingDeleteFiller(filler)}
                          className="h-9 w-9 text-muted-foreground hover:text-destructive hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Sub-Tab 3: Aset Others */}
          <TabsContent value="others" className="mt-4 space-y-4 min-w-0">
            <div className="relative max-w-md w-full min-w-0">
              <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                type="text"
                value={otherSearch}
                onChange={(e) => setOtherSearch(e.target.value)}
                placeholder="Cari nama elemen pelengkap..."
                className="pl-9"
              />
            </div>

            {filteredOthers.length === 0 ? (
              <EmptyOrErrorState
                mode="empty"
                title={otherSearch ? 'Elemen tidak ditemukan' : 'Belum ada aset other'}
                description={
                  otherSearch
                    ? 'Coba ubah kata kunci pencarian Anda.'
                    : 'Tambahkan gambar aksesori seperti pita, boneka mini, atau topper PNG/WEBP transparan.'
                }
                actionLabel={otherSearch ? undefined : 'Tambah other'}
                onAction={otherSearch ? undefined : openCreateOtherModal}
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 w-full min-w-0">
                {filteredOthers.map((other) => (
                  <Card
                    key={other.id}
                    className="p-4 sm:p-5 h-full flex flex-col justify-between overflow-hidden min-w-0"
                  >
                    <div className="min-w-0">
                      <div className="aspect-square w-full checkerboard-bg rounded-md overflow-hidden border border-border flex items-center justify-center p-3">
                        <img
                          src={other.thumbnailUrl || other.imageUrl}
                          alt={other.name}
                          className="w-full h-full object-contain"
                          loading="lazy"
                        />
                      </div>

                      <h3 className="text-[15px] font-semibold text-foreground line-clamp-2 break-words leading-snug mt-3">
                        {other.name}
                      </h3>

                      <div className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 min-w-0">
                        <span className="text-sm sm:text-[15px] font-semibold text-foreground tabular-nums whitespace-nowrap">
                          {formatRupiah(other.unitPrice)}
                        </span>
                        <span className="text-xs text-muted-foreground">per item</span>
                      </div>

                      <p className="text-xs text-muted-foreground mt-1 tabular-nums">
                        Tinggi {other.defaultHeightPx ?? 120} px
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-3 mt-3 border-t border-border min-w-0">
                      <div className="min-w-0 flex items-center gap-2">
                        <Switch
                          checked={other.isActive}
                          disabled={togglingId === other.id}
                          onCheckedChange={(checked) => void handleToggleOther(other, checked)}
                          aria-label={`Status aktif ${other.name}`}
                        />
                        <span className="text-xs text-muted-foreground truncate">
                          {other.isActive ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </div>

                      <div className="shrink-0 flex items-center gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openEditOtherModal(other)}
                          className="whitespace-nowrap px-2.5"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Ubah</span>
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Hapus ${other.name}`}
                          onClick={() => setPendingDeleteOther(other)}
                          className="h-9 w-9 text-muted-foreground hover:text-destructive hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Sub-Tab 4: Aset Wrapping */}
          <TabsContent value="wrappings" className="mt-4 space-y-4 min-w-0">
            {wrappings.length === 0 ? (
              <EmptyOrErrorState
                mode="empty"
                title="Belum ada varian wrapping"
                description="Tambahkan pasangan gambar lapisan belakang dan depan berlatar transparan."
                actionLabel="Tambah wrapping"
                onAction={openCreateWrappingModal}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 w-full min-w-0">
                {wrappings.map((wrapping) => (
                  <Card
                    key={wrapping.id}
                    className="p-4 sm:p-5 h-full flex flex-col justify-between overflow-hidden min-w-0"
                  >
                    <div className="min-w-0">
                      <div className="relative aspect-[4/5] w-full checkerboard-bg rounded-md overflow-hidden border border-border flex items-center justify-center">
                        {wrapping.thumbnailUrl ? (
                          <img
                            src={wrapping.thumbnailUrl}
                            alt={`Thumbnail ${wrapping.name}`}
                            className="w-full h-full object-contain p-3"
                            loading="lazy"
                          />
                        ) : (
                          <>
                            <img
                              src={wrapping.backImageUrl}
                              alt={`${wrapping.name} belakang`}
                              className="absolute inset-0 w-full h-full object-contain p-3 z-[1]"
                              loading="lazy"
                            />
                            <img
                              src={wrapping.frontImageUrl}
                              alt={`${wrapping.name} depan`}
                              style={{ opacity: wrapping.frontLayerOpacity ?? 1 }}
                              className="absolute inset-0 w-full h-full object-contain p-3 z-[2]"
                              loading="lazy"
                            />
                          </>
                        )}
                      </div>

                      <h3 className="text-[15px] font-semibold text-foreground line-clamp-2 break-words leading-snug mt-3">
                        {wrapping.name}
                      </h3>

                      <div className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 min-w-0">
                        <span className="text-sm sm:text-[15px] font-semibold text-foreground tabular-nums whitespace-nowrap">
                          {formatRupiah(wrapping.basePrice)}
                        </span>
                        <span className="text-xs text-muted-foreground">harga dasar</span>
                      </div>

                      <p className="text-xs text-muted-foreground mt-1 tabular-nums">
                        Opasitas depan {Math.round((wrapping.frontLayerOpacity ?? 1) * 100)}%
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-3 mt-3 border-t border-border min-w-0">
                      <div className="min-w-0 flex items-center gap-2">
                        <Switch
                          checked={wrapping.isActive}
                          disabled={togglingId === wrapping.id}
                          onCheckedChange={(checked) => void handleToggleWrapping(wrapping, checked)}
                          aria-label={`Status aktif ${wrapping.name}`}
                        />
                        <span className="text-xs text-muted-foreground truncate">
                          {wrapping.isActive ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </div>

                      <div className="shrink-0 flex items-center gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openEditWrappingModal(wrapping)}
                          className="whitespace-nowrap px-2.5"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Ubah</span>
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Hapus ${wrapping.name}`}
                          onClick={() => setPendingDeleteWrapping(wrapping)}
                          className="h-9 w-9 text-muted-foreground hover:text-destructive hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      <ConfirmDeleteDialog
        open={Boolean(pendingDeleteFlower)}
        title="Hapus aset bunga ini?"
        description={
          pendingDeleteFlower
            ? `Aset bunga "${pendingDeleteFlower.name}" akan dihapus permanen dari daftar kanvas.`
            : ''
        }
        onOpenChange={(open) => {
          if (!open) setPendingDeleteFlower(null);
        }}
        onConfirm={async () => {
          if (pendingDeleteFlower) {
            await deleteFlower(pendingDeleteFlower.id);
          }
        }}
      />

      <ConfirmDeleteDialog
        open={Boolean(pendingDeleteFiller)}
        title="Hapus aset filler ini?"
        description={
          pendingDeleteFiller
            ? `Aset filler "${pendingDeleteFiller.name}" akan dihapus permanen dari daftar kanvas.`
            : ''
        }
        onOpenChange={(open) => {
          if (!open) setPendingDeleteFiller(null);
        }}
        onConfirm={async () => {
          if (pendingDeleteFiller) {
            await deleteFiller(pendingDeleteFiller.id);
          }
        }}
      />

      <ConfirmDeleteDialog
        open={Boolean(pendingDeleteOther)}
        title="Hapus aset other ini?"
        description={
          pendingDeleteOther
            ? `Aset "${pendingDeleteOther.name}" akan dihapus permanen dari daftar kanvas.`
            : ''
        }
        onOpenChange={(open) => {
          if (!open) setPendingDeleteOther(null);
        }}
        onConfirm={async () => {
          if (pendingDeleteOther) {
            await deleteOther(pendingDeleteOther.id);
          }
        }}
      />

      <ConfirmDeleteDialog
        open={Boolean(pendingDeleteWrapping)}
        title="Hapus varian wrapping ini?"
        description={
          pendingDeleteWrapping
            ? `Varian wrapping "${pendingDeleteWrapping.name}" akan dihapus permanen dari daftar kanvas.`
            : ''
        }
        onOpenChange={(open) => {
          if (!open) setPendingDeleteWrapping(null);
        }}
        onConfirm={async () => {
          if (pendingDeleteWrapping) {
            await deleteWrapping(pendingDeleteWrapping.id);
          }
        }}
      />
    </div>
  );
};

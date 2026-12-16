import React, { useMemo } from 'react';
import {
  BarChart3,
  Calendar,
  ExternalLink,
  Flower2,
  Layers,
  Plus,
  ShoppingBag,
} from 'lucide-react';
import { AMBIENT_MEDIA } from '../../config/ambientMedia';
import { useAdmin } from '../../context/AdminContext';
import { formatRupiah } from '../../utils/formatters';
import { AmbientCardBackdrop } from '../common/AmbientCardBackdrop';
import { EmptyOrErrorState } from '../common/EmptyOrErrorState';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { CategoryDonutChart } from './CategoryDonutChart';
import { ContentReadinessGauge } from './ContentReadinessGauge';

function getLocalGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 11) return 'Selamat pagi';
  if (hour < 15) return 'Selamat siang';
  if (hour < 18) return 'Selamat sore';
  return 'Selamat malam';
}

function getFormattedTodayId(): string {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());
}

export const DashboardOverviewView: React.FC = () => {
  const {
    admin,
    flowers,
    fillers,
    others,
    wrappings,
    catalogProducts,
    workshops,
    settings,
    isLoadingData,
    dataError,
    refreshAllData,
    setActiveSection,
    openCreateFlowerModal,
    openCreateWrappingModal,
    openCreateCatalogModal,
    openCreateWorkshopModal,
  } = useAdmin();

  const metrics = useMemo(() => {
    const activeFlowers = flowers.filter((f) => f.isActive);
    const activeFillers = fillers.filter((f) => f.isActive);
    const activeOthers = others.filter((o) => o.isActive);
    const activeWrappings = wrappings.filter((w) => w.isActive);
    const activeCatalog = catalogProducts.filter((c) => c.isActive);
    const activeWorkshops = workshops.filter((ws) => ws.isActive);

    const totalFloralElementsCount = flowers.length + fillers.length + others.length;
    const activeFloralElementsCount =
      activeFlowers.length + activeFillers.length + activeOthers.length;

    const minWrappingPrice =
      wrappings.length > 0 ? Math.min(...wrappings.map((w) => w.basePrice)) : 0;

    const promoCount = catalogProducts.filter(
      (c) => typeof c.discountPrice === 'number' && c.discountPrice > 0 && c.discountPrice < c.price
    ).length;

    const minWorkshopPrice =
      workshops.length > 0 ? Math.min(...workshops.map((ws) => ws.price)) : 0;

    const effectivePrices = catalogProducts.map((c) =>
      typeof c.discountPrice === 'number' && c.discountPrice > 0 && c.discountPrice < c.price
        ? c.discountPrice
        : c.price
    );
    const minCatalogPrice = effectivePrices.length > 0 ? Math.min(...effectivePrices) : 0;
    const maxCatalogPrice = effectivePrices.length > 0 ? Math.max(...effectivePrices) : 0;

    const categoryMap = new Map<string, number>();
    for (const item of catalogProducts) {
      const key = item.category.trim() || 'Lainnya';
      categoryMap.set(key, (categoryMap.get(key) || 0) + 1);
    }
    const categoryDistribution = Array.from(categoryMap.entries())
      .map(([name, count]) => ({
        name,
        count,
        percentage:
          catalogProducts.length > 0 ? Math.round((count / catalogProducts.length) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);

    const totalAllItems =
      totalFloralElementsCount + wrappings.length + catalogProducts.length + workshops.length;
    const totalActiveItems =
      activeFloralElementsCount +
      activeWrappings.length +
      activeCatalog.length +
      activeWorkshops.length;
    const overallActivePercent =
      totalAllItems > 0 ? Math.round((totalActiveItems / totalAllItems) * 100) : 0;

    const moduleReadiness = [
      {
        label: 'Elemen kanvas (bunga, fillers, others)',
        active: activeFloralElementsCount,
        total: totalFloralElementsCount,
        percent:
          totalFloralElementsCount > 0
            ? Math.round((activeFloralElementsCount / totalFloralElementsCount) * 100)
            : 0,
      },
      {
        label: 'Varian wrapping',
        active: activeWrappings.length,
        total: wrappings.length,
        percent:
          wrappings.length > 0 ? Math.round((activeWrappings.length / wrappings.length) * 100) : 0,
      },
      {
        label: 'Produk katalog',
        active: activeCatalog.length,
        total: catalogProducts.length,
        percent:
          catalogProducts.length > 0
            ? Math.round((activeCatalog.length / catalogProducts.length) * 100)
            : 0,
      },
      {
        label: 'Jadwal workshop',
        active: activeWorkshops.length,
        total: workshops.length,
        percent:
          workshops.length > 0 ? Math.round((activeWorkshops.length / workshops.length) * 100) : 0,
      },
    ];

    return {
      activeFlowersCount: activeFlowers.length,
      activeFillersCount: activeFillers.length,
      activeOthersCount: activeOthers.length,
      totalFloralElementsCount,
      activeFloralElementsCount,
      activeWrappingsCount: activeWrappings.length,
      activeCatalogCount: activeCatalog.length,
      activeWorkshopsCount: activeWorkshops.length,
      minWrappingPrice,
      promoCount,
      minWorkshopPrice,
      minCatalogPrice,
      maxCatalogPrice,
      categoryDistribution,
      totalAllItems,
      totalActiveItems,
      overallActivePercent,
      moduleReadiness,
    };
  }, [flowers, fillers, others, wrappings, catalogProducts, workshops]);

  if (isLoadingData && !settings) {
    return <EmptyOrErrorState mode="loading" skeletonCount={4} />;
  }

  if (dataError && !settings) {
    return (
      <EmptyOrErrorState
        mode="error"
        title="Gagal memuat ringkasan dashboard"
        description={dataError}
        actionLabel="Coba lagi"
        onAction={() => void refreshAllData()}
      />
    );
  }

  const greeting = getLocalGreeting();
  const ownerName = admin?.name || 'Owner Bloomcraft';
  const todayFormatted = getFormattedTodayId();

  return (
    <div className="w-full max-w-6xl min-w-0 space-y-4 sm:space-y-6">
      {/* 1. Banner Sapaan Personal untuk Owner dengan Foto Bunga + Aksen Gelap Plum-Violet & Teks Putih Tanpa Tombol Aksi */}
      <Card className="rounded-lg overflow-hidden min-w-0 min-h-[124px] sm:min-h-[140px] relative bg-[#2b1532] text-white border border-border flex flex-col justify-center">
        <AmbientCardBackdrop imageUrl={AMBIENT_MEDIA.greetingBanner} />
        <div className="relative z-10 p-5 sm:p-6 max-w-2xl min-w-0">
          <h2 className="text-base sm:text-xl font-semibold tracking-tight text-white break-words leading-snug">
            {greeting}, {ownerName}
          </h2>
          <p className="text-xs sm:text-[13px] text-white/80 mt-1 break-words">
            {todayFormatted}
          </p>
          <p className="text-xs sm:text-sm text-white/90 leading-relaxed mt-2 break-words">
            Pantau ketersediaan aset kanvas, produk katalog, dan jadwal workshop yang tampil untuk pelanggan hari ini.
          </p>
        </div>
      </Card>

      {/* 2. 4 Kartu Metrik Ringkas Anti-Overflow dengan Aksen Soft Gradient Pink-Ungu */}
      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 w-full min-w-0">
        <Card className="p-4 sm:p-5 rounded-lg h-full flex flex-col justify-between overflow-hidden min-w-0">
          <div>
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-md bloom-soft-gradient text-primary flex items-center justify-center shrink-0">
                <Flower2 className="w-4 h-4" />
              </div>
              <span className="text-xs sm:text-[13px] font-medium text-muted-foreground leading-snug break-words min-w-0">
                Aset bunga & pelengkap
              </span>
            </div>
            <div className="mt-3 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 min-w-0">
              <span className="text-xl sm:text-2xl font-semibold text-foreground tabular-nums leading-none">
                {metrics.activeFloralElementsCount}
              </span>
              <span className="text-xs text-muted-foreground whitespace-nowrap">
                dari {metrics.totalFloralElementsCount} elemen
              </span>
            </div>
          </div>
          <div className="mt-2 pt-2 border-t border-border text-xs text-muted-foreground leading-normal break-words tabular-nums">
            {metrics.activeFlowersCount} bunga, {metrics.activeFillersCount} filler, {metrics.activeOthersCount} other
          </div>
        </Card>

        <Card className="p-4 sm:p-5 rounded-lg h-full flex flex-col justify-between overflow-hidden min-w-0">
          <div>
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-md bloom-soft-gradient text-primary flex items-center justify-center shrink-0">
                <Layers className="w-4 h-4" />
              </div>
              <span className="text-xs sm:text-[13px] font-medium text-muted-foreground leading-snug break-words min-w-0">
                Varian wrapping
              </span>
            </div>
            <div className="mt-3 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 min-w-0">
              <span className="text-xl sm:text-2xl font-semibold text-foreground tabular-nums leading-none">
                {metrics.activeWrappingsCount}
              </span>
              <span className="text-xs text-muted-foreground whitespace-nowrap">
                dari {wrappings.length} varian
              </span>
            </div>
          </div>
          <div className="mt-2 pt-2 border-t border-border text-xs text-muted-foreground leading-normal break-words tabular-nums">
            Mulai {formatRupiah(metrics.minWrappingPrice)}
          </div>
        </Card>

        <Card className="p-4 sm:p-5 rounded-lg h-full flex flex-col justify-between overflow-hidden min-w-0">
          <div>
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-md bloom-soft-gradient text-primary flex items-center justify-center shrink-0">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <span className="text-xs sm:text-[13px] font-medium text-muted-foreground leading-snug break-words min-w-0">
                Produk katalog
              </span>
            </div>
            <div className="mt-3 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 min-w-0">
              <span className="text-xl sm:text-2xl font-semibold text-foreground tabular-nums leading-none">
                {metrics.activeCatalogCount}
              </span>
              <span className="text-xs text-muted-foreground whitespace-nowrap">
                dari {catalogProducts.length} produk
              </span>
            </div>
          </div>
          <div className="mt-2 pt-2 border-t border-border text-xs text-muted-foreground leading-normal break-words tabular-nums">
            {metrics.promoCount} produk promo
          </div>
        </Card>

        <Card className="p-4 sm:p-5 rounded-lg h-full flex flex-col justify-between overflow-hidden min-w-0">
          <div>
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-md bloom-soft-gradient text-primary flex items-center justify-center shrink-0">
                <Calendar className="w-4 h-4" />
              </div>
              <span className="text-xs sm:text-[13px] font-medium text-muted-foreground leading-snug break-words min-w-0">
                Jadwal workshop
              </span>
            </div>
            <div className="mt-3 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 min-w-0">
              <span className="text-xl sm:text-2xl font-semibold text-foreground tabular-nums leading-none">
                {metrics.activeWorkshopsCount}
              </span>
              <span className="text-xs text-muted-foreground whitespace-nowrap">
                dari {workshops.length} kelas
              </span>
            </div>
          </div>
          <div className="mt-2 pt-2 border-t border-border text-xs text-muted-foreground leading-normal break-words tabular-nums">
            Mulai {formatRupiah(metrics.minWorkshopPrice)}
          </div>
        </Card>
      </div>

      {/* 3. Visualisasi Data Bervariasi & Bersih Tanpa Gambar Atmosfer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 w-full min-w-0">
        <div className="lg:col-span-7 min-w-0">
          <CategoryDonutChart
            categories={metrics.categoryDistribution}
            totalProducts={catalogProducts.length}
            minPrice={metrics.minCatalogPrice}
            maxPrice={metrics.maxCatalogPrice}
          />
        </div>

        <div className="lg:col-span-5 min-w-0">
          <ContentReadinessGauge
            overallActivePercent={metrics.overallActivePercent}
            totalActiveItems={metrics.totalActiveItems}
            totalAllItems={metrics.totalAllItems}
            modules={metrics.moduleReadiness}
          />
        </div>
      </div>

      {/* 4. Bagian Bawah: Pintasan Aksi Cepat & Ringkasan Konfigurasi Toko */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 w-full min-w-0">
        <Card className="lg:col-span-6 p-4 sm:p-5 rounded-lg h-full overflow-hidden min-w-0">
          <h3 className="text-[15px] sm:text-base font-semibold text-foreground break-words">
            Pintasan aksi cepat
          </h3>
          <p className="text-xs sm:text-[13px] text-muted-foreground mt-0.5 mb-4 break-words">
            Tambahkan konten baru langsung dari halaman ringkasan.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full min-w-0">
            <Button
              type="button"
              variant="outline"
              onClick={openCreateFlowerModal}
              className="w-full justify-start text-left"
            >
              <Plus className="w-4 h-4 text-primary" />
              <span>Tambah aset kanvas</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={openCreateWrappingModal}
              className="w-full justify-start text-left"
            >
              <Plus className="w-4 h-4 text-accent" />
              <span>Tambah wrapping</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={openCreateCatalogModal}
              className="w-full justify-start text-left"
            >
              <Plus className="w-4 h-4 text-primary" />
              <span>Tambah katalog</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={openCreateWorkshopModal}
              className="w-full justify-start text-left"
            >
              <Plus className="w-4 h-4 text-accent" />
              <span>Tambah workshop</span>
            </Button>
            <Button
              asChild
              variant="default"
              className="w-full sm:col-span-2 justify-between"
            >
              <a
                href="https://bloomcraft-ds.streamlit.app"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="inline-flex items-center gap-2 min-w-0">
                  <BarChart3 className="w-4 h-4 shrink-0" />
                  <span className="truncate">Buka Dashboard Analitik (Streamlit)</span>
                </span>
                <ExternalLink className="w-4 h-4 shrink-0" />
              </a>
            </Button>
          </div>
        </Card>

        <Card className="lg:col-span-6 p-4 sm:p-5 rounded-lg h-full overflow-hidden min-w-0">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-3 min-w-0">
            <h3 className="text-[15px] sm:text-base font-semibold text-foreground break-words">
              Konfigurasi toko dan AI
            </h3>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setActiveSection('settings')}
              className="shrink-0 self-start sm:self-auto whitespace-nowrap"
            >
              Ubah
            </Button>
          </div>

          {settings && (
            <div className="space-y-3 w-full min-w-0">
              <div className="min-w-0">
                <div className="text-xs text-muted-foreground">Nomor WhatsApp toko</div>
                <div className="text-sm font-medium text-foreground break-words mt-0.5 tabular-nums">
                  {settings.storeProfile.whatsappNumber}
                </div>
              </div>
              <div className="min-w-0">
                <div className="text-xs text-muted-foreground">Biaya jasa merangkai dasar</div>
                <div className="text-sm font-medium text-foreground break-words mt-0.5 tabular-nums">
                  {formatRupiah(settings.pricingRules.baseArrangementFee)}
                </div>
              </div>
              <div className="min-w-0">
                <div className="text-xs text-muted-foreground">Pesan pembuka chat</div>
                <div className="text-sm font-medium text-foreground line-clamp-2 break-words mt-0.5">
                  {settings.aiAssistantConfig.welcomeMessage}
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

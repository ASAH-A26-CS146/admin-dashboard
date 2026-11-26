import React, { useState } from 'react';
import { Calendar, Clock, MapPin, Pencil, Trash2 } from 'lucide-react';
import { AMBIENT_MEDIA } from '../../config/ambientMedia';
import { useAdmin } from '../../context/AdminContext';
import { WorkshopSession } from '../../types/admin.types';
import { formatRupiah } from '../../utils/formatters';
import { ConfirmDeleteDialog } from '../common/ConfirmDeleteDialog';
import { EmptyOrErrorState } from '../common/EmptyOrErrorState';
import { PageContextBanner } from '../common/PageContextBanner';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Switch } from '../ui/switch';

export const WorkshopManagerView: React.FC = () => {
  const {
    workshops,
    isLoadingData,
    dataError,
    refreshAllData,
    openCreateWorkshopModal,
    openEditWorkshopModal,
    toggleWorkshopStatus,
    deleteWorkshop,
  } = useAdmin();

  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<WorkshopSession | null>(null);

  const handleToggle = async (workshop: WorkshopSession, nextChecked: boolean) => {
    setTogglingId(workshop.id);
    try {
      await toggleWorkshopStatus(workshop.id, nextChecked);
    } finally {
      setTogglingId(null);
    }
  };

  if (isLoadingData && workshops.length === 0) {
    return <EmptyOrErrorState mode="loading" skeletonCount={2} />;
  }

  if (dataError && workshops.length === 0) {
    return (
      <EmptyOrErrorState
        mode="error"
        title="Gagal memuat jadwal workshop"
        description={dataError}
        actionLabel="Coba lagi"
        onAction={() => void refreshAllData()}
      />
    );
  }

  if (workshops.length === 0) {
    return (
      <div className="w-full max-w-6xl min-w-0 space-y-4">
        <PageContextBanner
          imageUrl={AMBIENT_MEDIA.workshopBanner}
          title="Kelas Merangkai Bunga"
          subtitle="Publikasikan jadwal workshop mendatang beserta rincian fasilitas dan biaya pendaftaran."
        />
        <EmptyOrErrorState
          mode="empty"
          title="Belum ada jadwal workshop"
          description="Tambahkan jadwal kelas merangkai bunga beserta biaya dan fasilitas peserta."
          actionLabel="Tambah workshop"
          onAction={openCreateWorkshopModal}
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl min-w-0 space-y-4">
      <PageContextBanner
        imageUrl={AMBIENT_MEDIA.workshopBanner}
        title="Kelas Merangkai Bunga"
        subtitle="Publikasikan jadwal workshop mendatang beserta rincian fasilitas dan biaya pendaftaran."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 w-full min-w-0">
        {workshops.map((workshop) => (
          <Card
            key={workshop.id}
            className="p-4 sm:p-5 h-full flex flex-col justify-between overflow-hidden min-w-0"
          >
            <div className="min-w-0">
              <div className="aspect-[16/9] w-full rounded-md bg-muted overflow-hidden border border-border">
                <img
                  src={workshop.bannerImageUrl}
                  alt={workshop.title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>

              <h3 className="text-[15px] sm:text-base font-semibold text-foreground line-clamp-2 break-words leading-snug mt-3.5">
                {workshop.title}
              </h3>

              <div className="mt-2.5 space-y-1.5 text-xs sm:text-[13px] text-muted-foreground min-w-0">
                <div className="flex items-start gap-2 min-w-0">
                  <Calendar className="w-3.5 h-3.5 text-muted-foreground mt-0.5 shrink-0" />
                  <span className="break-words min-w-0">{workshop.dateLabel}</span>
                </div>
                <div className="flex items-start gap-2 min-w-0">
                  <Clock className="w-3.5 h-3.5 text-muted-foreground mt-0.5 shrink-0" />
                  <span className="break-words min-w-0 tabular-nums">{workshop.timeLabel}</span>
                </div>
                <div className="flex items-start gap-2 min-w-0">
                  <MapPin className="w-3.5 h-3.5 text-muted-foreground mt-0.5 shrink-0" />
                  <span className="break-words min-w-0">{workshop.location}</span>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 min-w-0">
                <span className="text-sm sm:text-[15px] font-semibold text-foreground tabular-nums whitespace-nowrap">
                  {formatRupiah(workshop.price)}
                </span>
                <span className="text-xs text-muted-foreground">per peserta</span>
              </div>

              {workshop.includes.length > 0 && (
                <p className="text-xs text-muted-foreground mt-1.5 tabular-nums">
                  {workshop.includes.length} fasilitas termasuk dalam kelas
                </p>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 mt-4 border-t border-border min-w-0">
              <div className="min-w-0 flex items-center gap-2">
                <Switch
                  checked={workshop.isActive}
                  disabled={togglingId === workshop.id}
                  onCheckedChange={(checked) => void handleToggle(workshop, checked)}
                  aria-label={`Status aktif ${workshop.title}`}
                />
                <span className="text-xs text-muted-foreground truncate">
                  {workshop.isActive ? 'Aktif' : 'Nonaktif'}
                </span>
              </div>

              <div className="shrink-0 flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => openEditWorkshopModal(workshop)}
                  className="whitespace-nowrap px-2.5"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Ubah</span>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Hapus ${workshop.title}`}
                  onClick={() => setPendingDelete(workshop)}
                  className="h-9 w-9 text-muted-foreground hover:text-destructive hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <ConfirmDeleteDialog
        open={Boolean(pendingDelete)}
        title="Hapus jadwal workshop ini?"
        description={
          pendingDelete
            ? `Jadwal "${pendingDelete.title}" akan dihapus permanen dari daftar kelas.`
            : ''
        }
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        onConfirm={async () => {
          if (pendingDelete) {
            await deleteWorkshop(pendingDelete.id);
          }
        }}
      />
    </div>
  );
};

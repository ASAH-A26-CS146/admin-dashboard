import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Calculator,
  ChevronRight,
  MessageSquare,
  RefreshCw,
  Store,
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { settingsAdminService } from '../../services/settingsAdminService';
import { AiHealthStatus } from '../../types/admin.types';
import { formatRupiah } from '../../utils/formatters';
import { EmptyOrErrorState } from '../common/EmptyOrErrorState';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import {
  SettingSectionModal,
  SettingSectionType,
} from './SettingSectionModal';

export const SettingsManagerView: React.FC = () => {
  const { settings, isLoadingData, dataError, refreshAllData } = useAdmin();

  const [activeSectionModal, setActiveSectionModal] =
    useState<SettingSectionType | null>(null);
  const [aiHealth, setAiHealth] = useState<AiHealthStatus | null>(null);
  const [aiHealthError, setAiHealthError] = useState<string | null>(null);
  const [isCheckingAiHealth, setIsCheckingAiHealth] = useState<boolean>(false);

  const checkAiHealth = useCallback(async () => {
    setIsCheckingAiHealth(true);
    setAiHealthError(null);
    try {
      const status = await settingsAdminService.getAiHealth();
      setAiHealth(status);
    } catch (err) {
      setAiHealth(null);
      setAiHealthError(
        err instanceof Error
          ? err.message
          : 'Layanan AI sedang tidak tersedia. Pelanggan diarahkan ke tombol fallback WhatsApp.'
      );
    } finally {
      setIsCheckingAiHealth(false);
    }
  }, []);

  useEffect(() => {
    void checkAiHealth();
  }, [checkAiHealth]);

  if (isLoadingData && !settings) {
    return <EmptyOrErrorState mode="loading" skeletonCount={3} />;
  }

  if (dataError && !settings) {
    return (
      <EmptyOrErrorState
        mode="error"
        title="Gagal memuat pengaturan toko"
        description={dataError}
        actionLabel="Coba lagi"
        onAction={() => void refreshAllData()}
      />
    );
  }

  if (!settings) return null;

  const settingCards: Array<{
    key: string;
    icon: React.ReactNode;
    title: string;
    summary: string;
    onClick: () => void;
  }> = [
    {
      key: 'profile',
      icon: <Store className="w-5 h-5" />,
      title: 'Profil & WhatsApp Toko',
      summary: `${settings.storeProfile.brandName} (${settings.storeProfile.whatsappNumber})`,
      onClick: () => setActiveSectionModal('profile'),
    },
    {
      key: 'pricing',
      icon: <Calculator className="w-5 h-5" />,
      title: 'Aturan Harga AI',
      summary: `Jasa dasar ${formatRupiah(settings.pricingRules.baseArrangementFee)}`,
      onClick: () => setActiveSectionModal('pricing'),
    },
    {
      key: 'chatbot',
      icon: <MessageSquare className="w-5 h-5" />,
      title: 'Pesan Pembuka ChatBot',
      summary: `${settings.aiAssistantConfig.defaultSuggestedFollowUps.length} pertanyaan pemantik`,
      onClick: () => setActiveSectionModal('chatbot'),
    },
  ];

  const isAiOnline = Boolean(aiHealth && !aiHealthError);

  return (
    <div className="w-full max-w-6xl min-w-0 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5 sm:gap-4 w-full min-w-0">
        {settingCards.map((card) => (
          <button
            key={card.key}
            type="button"
            onClick={card.onClick}
            className="w-full h-full min-w-0 text-left bg-card text-card-foreground border border-border rounded-lg p-4 sm:p-5 flex items-center justify-between gap-3 md:flex-col md:items-start md:justify-between hover:border-primary/40 hover:bg-primary/5 active:bg-muted/70 transition-colors min-h-[84px] sm:min-h-[120px]"
          >
            <div className="flex items-center justify-between gap-2 md:w-full shrink-0 md:shrink">
              <div className="w-9 h-9 rounded-md bloom-soft-gradient text-primary flex items-center justify-center shrink-0">
                {card.icon}
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground hidden md:inline-flex" />
            </div>

            <div className="flex-1 min-w-0 md:w-full md:mt-4">
              <div className="text-sm sm:text-[15px] font-semibold text-card-foreground truncate">
                {card.title}
              </div>
              <div className="text-xs sm:text-[13px] text-muted-foreground truncate mt-1 tabular-nums">
                {card.summary}
              </div>
            </div>

            <div className="shrink-0 text-muted-foreground md:hidden flex items-center">
              <ChevronRight className="w-4 h-4" />
            </div>
          </button>
        ))}
      </div>

      {/* Status Kesehatan Layanan AI (GET /api/v1/ai/health) */}
      <Card className="p-4 sm:p-5 rounded-lg bg-card border border-border min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 min-w-0">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-9 h-9 rounded-md bloom-soft-gradient text-primary flex items-center justify-center shrink-0 mt-0.5">
              <Activity className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm sm:text-[15px] font-semibold text-foreground">
                  Status Layanan AI
                </h3>
                {isCheckingAiHealth ? (
                  <Badge variant="secondary" className="text-[11px]">
                    Memeriksa...
                  </Badge>
                ) : isAiOnline ? (
                  <Badge
                    variant="secondary"
                    className="text-[11px] bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-transparent"
                  >
                    Online
                  </Badge>
                ) : (
                  <Badge
                    variant="secondary"
                    className="text-[11px] bg-amber-500/15 text-amber-700 dark:text-amber-300 border-transparent"
                  >
                    Offline / Degraded
                  </Badge>
                )}
              </div>

              {isAiOnline && aiHealth ? (
                <p className="text-xs sm:text-[13px] text-muted-foreground mt-1 break-words tabular-nums">
                  {typeof aiHealth.catalog_count === 'number'
                    ? `${aiHealth.catalog_count} produk katalog terbaca oleh layanan AI.`
                    : 'Layanan AI terhubung dan siap melayani chat pelanggan.'}
                  {aiHealth.catalog_source ? ` Sumber data: ${aiHealth.catalog_source}.` : ''}
                </p>
              ) : !isCheckingAiHealth ? (
                <p className="text-xs sm:text-[13px] text-muted-foreground mt-1 break-words">
                  {aiHealthError ||
                    'Layanan AI sedang tidak tersedia.'}{' '}
                  Pelanggan otomatis diarahkan ke tombol fallback WhatsApp ({settings.storeProfile.whatsappNumber}).
                </p>
              ) : null}
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isCheckingAiHealth}
            onClick={() => void checkAiHealth()}
            className="shrink-0 self-start sm:self-center whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isCheckingAiHealth ? 'animate-spin' : ''}`} />
            <span>{isAiOnline ? 'Periksa ulang' : 'Coba lagi'}</span>
          </Button>
        </div>
      </Card>

      <SettingSectionModal
        openSection={activeSectionModal}
        settings={settings}
        onClose={() => setActiveSectionModal(null)}
      />
    </div>
  );
};

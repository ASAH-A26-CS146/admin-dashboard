import React, { useState } from 'react';
import {
  Calculator,
  ChevronRight,
  MessageSquare,
  Store,
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { formatRupiah } from '../../utils/formatters';
import { EmptyOrErrorState } from '../common/EmptyOrErrorState';
import {
  SettingSectionModal,
  SettingSectionType,
} from './SettingSectionModal';

export const SettingsManagerView: React.FC = () => {
  const { settings, isLoadingData, dataError, refreshAllData } = useAdmin();

  const [activeSectionModal, setActiveSectionModal] =
    useState<SettingSectionType | null>(null);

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

  return (
    <div className="w-full max-w-6xl min-w-0">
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

      <SettingSectionModal
        openSection={activeSectionModal}
        settings={settings}
        onClose={() => setActiveSectionModal(null)}
      />
    </div>
  );
};

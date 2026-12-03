import React from 'react';
import { Menu, Plus } from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { ADMIN_NAVIGATION_ITEMS } from '../../data/navigationConfig';
import { ThemeToggle } from '../common/ThemeToggle';
import { Button } from '../ui/button';

interface TopHeaderProps {
  isDesktop: boolean;
  onOpenMobileMenu: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({ isDesktop, onOpenMobileMenu }) => {
  const {
    activeSection,
    assetsSubTab,
    openCreateFlowerModal,
    openCreateFillerModal,
    openCreateOtherModal,
    openCreateWrappingModal,
    openCreateCatalogModal,
    openCreateWorkshopModal,
  } = useAdmin();

  const currentNav = ADMIN_NAVIGATION_ITEMS.find((item) => item.key === activeSection);
  const pageTitle = currentNav?.label || 'Ringkasan';

  const getPrimaryAction = (): {
    mobileLabel: string;
    desktopLabel: string;
    onClick: () => void;
  } | null => {
    if (activeSection === 'assets') {
      if (assetsSubTab === 'wrappings') {
        return {
          mobileLabel: 'Tambah',
          desktopLabel: 'Tambah wrapping',
          onClick: openCreateWrappingModal,
        };
      }
      if (assetsSubTab === 'fillers') {
        return {
          mobileLabel: 'Tambah',
          desktopLabel: 'Tambah filler',
          onClick: openCreateFillerModal,
        };
      }
      if (assetsSubTab === 'others') {
        return {
          mobileLabel: 'Tambah',
          desktopLabel: 'Tambah other',
          onClick: openCreateOtherModal,
        };
      }
      return {
        mobileLabel: 'Tambah',
        desktopLabel: 'Tambah bunga',
        onClick: openCreateFlowerModal,
      };
    }

    if (activeSection === 'catalog') {
      return {
        mobileLabel: 'Tambah',
        desktopLabel: 'Tambah produk',
        onClick: openCreateCatalogModal,
      };
    }

    if (activeSection === 'workshops') {
      return {
        mobileLabel: 'Tambah',
        desktopLabel: 'Tambah workshop',
        onClick: openCreateWorkshopModal,
      };
    }

    return null;
  };

  const primaryAction = getPrimaryAction();

  return (
    <header className="h-14 sm:h-16 shrink-0 px-4 sm:px-6 bg-card border-b border-border flex items-center justify-between gap-2 w-full min-w-0">
      <div className="flex items-center gap-2.5 flex-1 min-w-0">
        {!isDesktop && (
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={onOpenMobileMenu}
            aria-label="Buka menu navigasi"
            className="shrink-0"
          >
            <Menu className="w-4 h-4" />
          </Button>
        )}
        <h1 className="truncate block flex-1 min-w-0 text-lg sm:text-xl font-semibold tracking-tight text-foreground">
          {pageTitle}
        </h1>
      </div>

      <div className="shrink-0 flex items-center gap-2">
        <ThemeToggle />
        {primaryAction && (
          <Button
            type="button"
            onClick={primaryAction.onClick}
            className="whitespace-nowrap px-3 sm:px-4"
          >
            <Plus className="w-4 h-4" />
            <span className="sm:hidden">{primaryAction.mobileLabel}</span>
            <span className="hidden sm:inline">{primaryAction.desktopLabel}</span>
          </Button>
        )}
      </div>
    </header>
  );
};

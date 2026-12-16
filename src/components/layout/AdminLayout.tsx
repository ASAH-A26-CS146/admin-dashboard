import React, { useState } from 'react';
import {
  BarChart3,
  Calendar,
  ExternalLink,
  Flower2,
  LayoutDashboard,
  LogOut,
  Settings,
  ShoppingBag,
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { ADMIN_NAVIGATION_ITEMS } from '../../data/navigationConfig';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { cn } from '../../lib/utils';
import { AdminNavigationSection } from '../../types/admin.types';
import { FlowerFormModal } from '../assets/FlowerFormModal';
import { WrappingFormModal } from '../assets/WrappingFormModal';
import { CatalogFormModal } from '../catalog/CatalogFormModal';
import { Button } from '../ui/button';
import { Separator } from '../ui/separator';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '../ui/sheet';
import { WorkshopFormModal } from '../workshops/WorkshopFormModal';
import { TopHeader } from './TopHeader';

interface AdminLayoutProps {
  children: React.ReactNode;
}

const NAV_ICONS: Record<AdminNavigationSection, React.ReactNode> = {
  overview: <LayoutDashboard className="w-4 h-4 shrink-0" />,
  assets: <Flower2 className="w-4 h-4 shrink-0" />,
  catalog: <ShoppingBag className="w-4 h-4 shrink-0" />,
  workshops: <Calendar className="w-4 h-4 shrink-0" />,
  settings: <Settings className="w-4 h-4 shrink-0" />,
};

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const { activeSection, setActiveSection, admin, logout } = useAdmin();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const handleSelectNav = (section: AdminNavigationSection) => {
    setActiveSection(section);
    setMobileNavOpen(false);
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full w-full bg-card text-card-foreground">
      <div className="h-14 sm:h-16 shrink-0 px-4 lg:px-5 border-b border-border flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-md bloom-soft-gradient text-primary flex items-center justify-center shrink-0">
          <Flower2 className="w-4 h-4" />
        </div>
        <span className="text-[15px] font-semibold tracking-tight text-foreground truncate">
          Bloomcraft AI
        </span>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
        {ADMIN_NAVIGATION_ITEMS.map((item) => {
          const isActive = activeSection === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => handleSelectNav(item.key)}
              className={cn(
                'w-full min-h-[42px] px-3 py-2 rounded-md flex items-center gap-3 text-sm transition-colors text-left',
                isActive
                  ? 'bloom-soft-gradient text-primary font-medium'
                  : 'text-foreground/80 hover:bg-muted hover:text-foreground font-normal'
              )}
            >
              <span className={cn(isActive ? 'text-primary' : 'text-muted-foreground')}>
                {NAV_ICONS[item.key]}
              </span>
              <span className="truncate flex-1 min-w-0">{item.label}</span>
            </button>
          );
        })}

        <div className="pt-2">
          <Separator className="mb-2" />
          <a
            href="https://bloomcraft-ds.streamlit.app"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMobileNavOpen(false)}
            className="w-full min-h-[42px] px-3 py-2 rounded-md flex items-center gap-3 text-sm text-foreground/80 hover:bg-muted hover:text-foreground transition-colors"
          >
            <span className="text-primary">
              <BarChart3 className="w-4 h-4 shrink-0" />
            </span>
            <span className="truncate flex-1 min-w-0">Analitik Streamlit</span>
            <ExternalLink className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
          </a>
        </div>
      </nav>

      <div className="shrink-0 p-3 space-y-2.5">
        <Separator />
        {admin && (
          <div className="px-2 pt-1 min-w-0">
            <div className="text-xs sm:text-[13px] font-medium text-card-foreground truncate">
              {admin.name}
            </div>
            <div className="text-xs text-muted-foreground truncate mt-0.5">{admin.email}</div>
          </div>
        )}
        <Button
          type="button"
          variant="outline"
          onClick={() => void logout()}
          className="w-full justify-start"
        >
          <LogOut className="w-4 h-4" />
          <span>Keluar</span>
        </Button>
      </div>
    </div>
  );

  return (
    <div className="h-[100dvh] w-full overflow-hidden flex bg-background text-foreground">
      {isDesktop && (
        <aside className="w-[240px] h-[100dvh] shrink-0 bg-card border-r border-border flex flex-col">
          {renderSidebarContent()}
        </aside>
      )}

      {!isDesktop && (
        <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
          <SheetContent
            side="left"
            className="w-[264px] max-w-[85vw] p-0 flex flex-col bg-card text-card-foreground border-border"
          >
            <SheetHeader className="sr-only">
              <SheetTitle>Navigasi Bloomcraft AI</SheetTitle>
              <SheetDescription>Pilih halaman pengelolaan dashboard</SheetDescription>
            </SheetHeader>
            {renderSidebarContent()}
          </SheetContent>
        </Sheet>
      )}

      <div className="flex-1 min-w-0 h-[100dvh] flex flex-col overflow-hidden">
        <TopHeader
          isDesktop={isDesktop}
          onOpenMobileMenu={() => setMobileNavOpen(true)}
        />

        <main className="flex-1 min-w-0 min-h-0 overflow-y-auto overflow-x-hidden overscroll-y-contain [scrollbar-gutter:stable] p-4 sm:p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
          {children}
        </main>
      </div>

      {/* Global Quick-Action Form Modals */}
      <FlowerFormModal />
      <WrappingFormModal />
      <CatalogFormModal />
      <WorkshopFormModal />
    </div>
  );
};

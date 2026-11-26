import React from 'react';
import { Loader2 } from 'lucide-react';
import { Toaster } from 'sonner';
import { AssetsManagerView } from './components/assets/AssetsManagerView';
import { LoginView } from './components/auth/LoginView';
import { CatalogManagerView } from './components/catalog/CatalogManagerView';
import { DashboardOverviewView } from './components/dashboard/DashboardOverviewView';
import { AdminLayout } from './components/layout/AdminLayout';
import { SettingsManagerView } from './components/settings/SettingsManagerView';
import { WorkshopManagerView } from './components/workshops/WorkshopManagerView';
import { AdminProvider, useAdmin } from './context/AdminContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';

const AdminAppContent: React.FC = () => {
  const { isAuthenticated, isAuthInitializing, activeSection } = useAdmin();
  const { theme } = useTheme();

  if (isAuthInitializing) {
    return (
      <div className="min-h-[100dvh] bg-background text-foreground flex flex-col items-center justify-center gap-3 p-4">
        <Loader2 className="w-7 h-7 text-primary animate-spin" />
        <div className="text-sm text-muted-foreground">Memuat sesi dashboard...</div>
      </div>
    );
  }

  const renderSection = () => {
    switch (activeSection) {
      case 'overview':
        return <DashboardOverviewView />;
      case 'assets':
        return <AssetsManagerView />;
      case 'catalog':
        return <CatalogManagerView />;
      case 'workshops':
        return <WorkshopManagerView />;
      case 'settings':
        return <SettingsManagerView />;
      default:
        return <DashboardOverviewView />;
    }
  };

  return (
    <>
      {!isAuthenticated ? <LoginView /> : <AdminLayout>{renderSection()}</AdminLayout>}
      <Toaster position="top-center" richColors closeButton theme={theme} />
    </>
  );
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AdminProvider>
        <AdminAppContent />
      </AdminProvider>
    </ThemeProvider>
  );
};

export default App;

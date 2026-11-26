import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { apiClient } from '../services/apiClient';
import { assetAdminService } from '../services/assetAdminService';
import { authService } from '../services/authService';
import { catalogAdminService } from '../services/catalogAdminService';
import { mediaUploadService } from '../services/mediaUploadService';
import { settingsAdminService } from '../services/settingsAdminService';
import { workshopAdminService } from '../services/workshopAdminService';
import {
  AdminAuthLoginRequest,
  AdminNavigationSection,
  AdminProfile,
  AdminStoreSettings,
  AdminStoreSettingsPayload,
  AssetsSubTab,
  FlowerAssetFormPayload,
  FlowerAssetItem,
  KatalogProduct,
  KatalogProductFormPayload,
  MediaUploadFolder,
  MediaUploadResponse,
  WorkshopSession,
  WorkshopSessionFormPayload,
  WrappingAssetFormPayload,
  WrappingAssetItem,
} from '../types/admin.types';

interface AdminContextValue {
  admin: AdminProfile | null;
  isAuthenticated: boolean;
  isAuthInitializing: boolean;
  login: (payload: AdminAuthLoginRequest) => Promise<void>;
  logout: () => Promise<void>;

  activeSection: AdminNavigationSection;
  setActiveSection: (section: AdminNavigationSection) => void;
  assetsSubTab: AssetsSubTab;
  setAssetsSubTab: (tab: AssetsSubTab) => void;

  isFlowerModalOpen: boolean;
  editingFlower: FlowerAssetItem | null;
  openCreateFlowerModal: () => void;
  openEditFlowerModal: (flower: FlowerAssetItem) => void;
  closeFlowerModal: () => void;

  isWrappingModalOpen: boolean;
  editingWrapping: WrappingAssetItem | null;
  openCreateWrappingModal: () => void;
  openEditWrappingModal: (wrapping: WrappingAssetItem) => void;
  closeWrappingModal: () => void;

  isCatalogModalOpen: boolean;
  editingCatalogProduct: KatalogProduct | null;
  openCreateCatalogModal: () => void;
  openEditCatalogModal: (product: KatalogProduct) => void;
  closeCatalogModal: () => void;

  isWorkshopModalOpen: boolean;
  editingWorkshop: WorkshopSession | null;
  openCreateWorkshopModal: () => void;
  openEditWorkshopModal: (workshop: WorkshopSession) => void;
  closeWorkshopModal: () => void;

  flowers: FlowerAssetItem[];
  wrappings: WrappingAssetItem[];
  catalogProducts: KatalogProduct[];
  workshops: WorkshopSession[];
  settings: AdminStoreSettings | null;

  isLoadingData: boolean;
  dataError: string | null;
  refreshAllData: () => Promise<void>;

  createFlower: (payload: FlowerAssetFormPayload) => Promise<void>;
  updateFlower: (id: string, payload: FlowerAssetFormPayload) => Promise<void>;
  toggleFlowerStatus: (id: string, isActive: boolean) => Promise<void>;
  deleteFlower: (id: string) => Promise<void>;

  createWrapping: (payload: WrappingAssetFormPayload) => Promise<void>;
  updateWrapping: (id: string, payload: WrappingAssetFormPayload) => Promise<void>;
  toggleWrappingStatus: (id: string, isActive: boolean) => Promise<void>;
  deleteWrapping: (id: string) => Promise<void>;

  createCatalogProduct: (payload: KatalogProductFormPayload) => Promise<void>;
  updateCatalogProduct: (id: string, payload: KatalogProductFormPayload) => Promise<void>;
  toggleCatalogProductStatus: (id: string, isActive: boolean) => Promise<void>;
  deleteCatalogProduct: (id: string) => Promise<void>;

  createWorkshop: (payload: WorkshopSessionFormPayload) => Promise<void>;
  updateWorkshop: (id: string, payload: WorkshopSessionFormPayload) => Promise<void>;
  toggleWorkshopStatus: (id: string, isActive: boolean) => Promise<void>;
  deleteWorkshop: (id: string) => Promise<void>;

  updateSettings: (payload: AdminStoreSettingsPayload) => Promise<void>;
  uploadMediaFile: (file: File, folder: MediaUploadFolder) => Promise<MediaUploadResponse>;
}

const AdminContext = createContext<AdminContextValue | undefined>(undefined);

export const AdminProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [admin, setAdmin] = useState<AdminProfile | null>(null);
  const [isAuthInitializing, setIsAuthInitializing] = useState<boolean>(true);
  const [activeSection, setActiveSection] = useState<AdminNavigationSection>('overview');
  const [assetsSubTab, setAssetsSubTab] = useState<AssetsSubTab>('flowers');

  const [isFlowerModalOpen, setIsFlowerModalOpen] = useState(false);
  const [editingFlower, setEditingFlower] = useState<FlowerAssetItem | null>(null);

  const [isWrappingModalOpen, setIsWrappingModalOpen] = useState(false);
  const [editingWrapping, setEditingWrapping] = useState<WrappingAssetItem | null>(null);

  const [isCatalogModalOpen, setIsCatalogModalOpen] = useState(false);
  const [editingCatalogProduct, setEditingCatalogProduct] = useState<KatalogProduct | null>(null);

  const [isWorkshopModalOpen, setIsWorkshopModalOpen] = useState(false);
  const [editingWorkshop, setEditingWorkshop] = useState<WorkshopSession | null>(null);

  const [flowers, setFlowers] = useState<FlowerAssetItem[]>([]);
  const [wrappings, setWrappings] = useState<WrappingAssetItem[]>([]);
  const [catalogProducts, setCatalogProducts] = useState<KatalogProduct[]>([]);
  const [workshops, setWorkshops] = useState<WorkshopSession[]>([]);
  const [settings, setSettings] = useState<AdminStoreSettings | null>(null);

  const [isLoadingData, setIsLoadingData] = useState<boolean>(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const refreshAllData = useCallback(async () => {
    setIsLoadingData(true);
    setDataError(null);
    try {
      const [flw, wrp, cat, ws, stg] = await Promise.all([
        assetAdminService.getFlowers(),
        assetAdminService.getWrappings(),
        catalogAdminService.getCatalogProducts(),
        workshopAdminService.getWorkshops(),
        settingsAdminService.getSettings(),
      ]);
      setFlowers(flw);
      setWrappings(wrp);
      setCatalogProducts(cat);
      setWorkshops(ws);
      setSettings(stg);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal memuat data dashboard.';
      setDataError(msg);
    } finally {
      setIsLoadingData(false);
    }
  }, []);

  useEffect(() => {
    apiClient.onUnauthorized(() => {
      setAdmin(null);
      toast.info('Sesi Anda telah berakhir. Silakan masuk kembali.');
    });
  }, []);

  useEffect(() => {
    const initSession = async () => {
      const token = authService.getStoredToken();
      if (!token) {
        setIsAuthInitializing(false);
        return;
      }
      try {
        const profile = await authService.getCurrentAdmin();
        setAdmin(profile);
        await refreshAllData();
      } catch {
        authService.clearSession();
        setAdmin(null);
      } finally {
        setIsAuthInitializing(false);
      }
    };
    void initSession();
  }, [refreshAllData]);

  const login = async (payload: AdminAuthLoginRequest) => {
    const session = await authService.login(payload);
    setAdmin(session.admin);
    toast.success(`Selamat datang kembali, ${session.admin.name}`);
    await refreshAllData();
  };

  const logout = async () => {
    await authService.logout();
    setAdmin(null);
    setActiveSection('overview');
    toast.info('Anda telah keluar dari sesi admin.');
  };

  const openCreateFlowerModal = () => {
    setActiveSection('assets');
    setAssetsSubTab('flowers');
    setEditingFlower(null);
    setIsFlowerModalOpen(true);
  };

  const openEditFlowerModal = (flower: FlowerAssetItem) => {
    setEditingFlower(flower);
    setIsFlowerModalOpen(true);
  };

  const closeFlowerModal = () => {
    setIsFlowerModalOpen(false);
    setEditingFlower(null);
  };

  const openCreateWrappingModal = () => {
    setActiveSection('assets');
    setAssetsSubTab('wrappings');
    setEditingWrapping(null);
    setIsWrappingModalOpen(true);
  };

  const openEditWrappingModal = (wrapping: WrappingAssetItem) => {
    setEditingWrapping(wrapping);
    setIsWrappingModalOpen(true);
  };

  const closeWrappingModal = () => {
    setIsWrappingModalOpen(false);
    setEditingWrapping(null);
  };

  const openCreateCatalogModal = () => {
    setActiveSection('catalog');
    setEditingCatalogProduct(null);
    setIsCatalogModalOpen(true);
  };

  const openEditCatalogModal = (product: KatalogProduct) => {
    setEditingCatalogProduct(product);
    setIsCatalogModalOpen(true);
  };

  const closeCatalogModal = () => {
    setIsCatalogModalOpen(false);
    setEditingCatalogProduct(null);
  };

  const openCreateWorkshopModal = () => {
    setActiveSection('workshops');
    setEditingWorkshop(null);
    setIsWorkshopModalOpen(true);
  };

  const openEditWorkshopModal = (workshop: WorkshopSession) => {
    setEditingWorkshop(workshop);
    setIsWorkshopModalOpen(true);
  };

  const closeWorkshopModal = () => {
    setIsWorkshopModalOpen(false);
    setEditingWorkshop(null);
  };

  const createFlower = async (payload: FlowerAssetFormPayload) => {
    const created = await assetAdminService.createFlower(payload);
    setFlowers((prev) => [created, ...prev]);
    toast.success(`Aset bunga "${created.name}" berhasil ditambahkan.`);
  };

  const updateFlower = async (id: string, payload: FlowerAssetFormPayload) => {
    const updated = await assetAdminService.updateFlower(id, payload);
    setFlowers((prev) => prev.map((item) => (item.id === id ? updated : item)));
    toast.success(`Perubahan bunga "${updated.name}" disimpan.`);
  };

  const toggleFlowerStatus = async (id: string, isActive: boolean) => {
    const updated = await assetAdminService.toggleFlowerStatus(id, isActive);
    setFlowers((prev) => prev.map((item) => (item.id === id ? updated : item)));
    toast.success(`${updated.name} kini ${isActive ? 'aktif' : 'nonaktif'} di kanvas customer.`);
  };

  const deleteFlower = async (id: string) => {
    const target = flowers.find((f) => f.id === id);
    await assetAdminService.deleteFlower(id);
    setFlowers((prev) => prev.filter((item) => item.id !== id));
    toast.success(target ? `Aset bunga "${target.name}" dihapus.` : 'Aset bunga dihapus.');
  };

  const createWrapping = async (payload: WrappingAssetFormPayload) => {
    const created = await assetAdminService.createWrapping(payload);
    setWrappings((prev) => [created, ...prev]);
    toast.success(`Varian wrapping "${created.name}" berhasil ditambahkan.`);
  };

  const updateWrapping = async (id: string, payload: WrappingAssetFormPayload) => {
    const updated = await assetAdminService.updateWrapping(id, payload);
    setWrappings((prev) => prev.map((item) => (item.id === id ? updated : item)));
    toast.success(`Perubahan wrapping "${updated.name}" disimpan.`);
  };

  const toggleWrappingStatus = async (id: string, isActive: boolean) => {
    const updated = await assetAdminService.toggleWrappingStatus(id, isActive);
    setWrappings((prev) => prev.map((item) => (item.id === id ? updated : item)));
    toast.success(`Wrapping ${updated.name} kini ${isActive ? 'aktif' : 'nonaktif'}.`);
  };

  const deleteWrapping = async (id: string) => {
    const target = wrappings.find((w) => w.id === id);
    await assetAdminService.deleteWrapping(id);
    setWrappings((prev) => prev.filter((item) => item.id !== id));
    toast.success(target ? `Varian wrapping "${target.name}" dihapus.` : 'Varian wrapping dihapus.');
  };

  const createCatalogProduct = async (payload: KatalogProductFormPayload) => {
    const created = await catalogAdminService.createCatalogProduct(payload);
    setCatalogProducts((prev) => [created, ...prev]);
    toast.success(`Produk katalog "${created.name}" berhasil ditambahkan.`);
  };

  const updateCatalogProduct = async (id: string, payload: KatalogProductFormPayload) => {
    const updated = await catalogAdminService.updateCatalogProduct(id, payload);
    setCatalogProducts((prev) => prev.map((item) => (item.id === id ? updated : item)));
    toast.success(`Perubahan produk "${updated.name}" disimpan.`);
  };

  const toggleCatalogProductStatus = async (id: string, isActive: boolean) => {
    const updated = await catalogAdminService.toggleCatalogProductStatus(id, isActive);
    setCatalogProducts((prev) => prev.map((item) => (item.id === id ? updated : item)));
    toast.success(`Produk ${updated.name} kini ${isActive ? 'aktif' : 'nonaktif'}.`);
  };

  const deleteCatalogProduct = async (id: string) => {
    const target = catalogProducts.find((c) => c.id === id);
    await catalogAdminService.deleteCatalogProduct(id);
    setCatalogProducts((prev) => prev.filter((item) => item.id !== id));
    toast.success(target ? `Produk "${target.name}" dihapus.` : 'Produk katalog dihapus.');
  };

  const createWorkshop = async (payload: WorkshopSessionFormPayload) => {
    const created = await workshopAdminService.createWorkshop(payload);
    setWorkshops((prev) => [created, ...prev]);
    toast.success(`Jadwal workshop "${created.title}" berhasil ditambahkan.`);
  };

  const updateWorkshop = async (id: string, payload: WorkshopSessionFormPayload) => {
    const updated = await workshopAdminService.updateWorkshop(id, payload);
    setWorkshops((prev) => prev.map((item) => (item.id === id ? updated : item)));
    toast.success(`Perubahan jadwal "${updated.title}" disimpan.`);
  };

  const toggleWorkshopStatus = async (id: string, isActive: boolean) => {
    const updated = await workshopAdminService.toggleWorkshopStatus(id, isActive);
    setWorkshops((prev) => prev.map((item) => (item.id === id ? updated : item)));
    toast.success(`Jadwal ${updated.title} kini ${isActive ? 'aktif' : 'nonaktif'}.`);
  };

  const deleteWorkshop = async (id: string) => {
    const target = workshops.find((w) => w.id === id);
    await workshopAdminService.deleteWorkshop(id);
    setWorkshops((prev) => prev.filter((item) => item.id !== id));
    toast.success(target ? `Jadwal "${target.title}" dihapus.` : 'Jadwal workshop dihapus.');
  };

  const updateSettings = async (payload: AdminStoreSettingsPayload) => {
    const updated = await settingsAdminService.updateSettings(payload);
    setSettings(updated);
    toast.success('Pengaturan toko dan konfigurasi AI berhasil disimpan.');
  };

  const uploadMediaFile = async (file: File, folder: MediaUploadFolder) => {
    return mediaUploadService.uploadImage(file, folder);
  };

  return (
    <AdminContext.Provider
      value={{
        admin,
        isAuthenticated: Boolean(admin),
        isAuthInitializing,
        login,
        logout,
        activeSection,
        setActiveSection,
        assetsSubTab,
        setAssetsSubTab,
        isFlowerModalOpen,
        editingFlower,
        openCreateFlowerModal,
        openEditFlowerModal,
        closeFlowerModal,
        isWrappingModalOpen,
        editingWrapping,
        openCreateWrappingModal,
        openEditWrappingModal,
        closeWrappingModal,
        isCatalogModalOpen,
        editingCatalogProduct,
        openCreateCatalogModal,
        openEditCatalogModal,
        closeCatalogModal,
        isWorkshopModalOpen,
        editingWorkshop,
        openCreateWorkshopModal,
        openEditWorkshopModal,
        closeWorkshopModal,
        flowers,
        wrappings,
        catalogProducts,
        workshops,
        settings,
        isLoadingData,
        dataError,
        refreshAllData,
        createFlower,
        updateFlower,
        toggleFlowerStatus,
        deleteFlower,
        createWrapping,
        updateWrapping,
        toggleWrappingStatus,
        deleteWrapping,
        createCatalogProduct,
        updateCatalogProduct,
        toggleCatalogProductStatus,
        deleteCatalogProduct,
        createWorkshop,
        updateWorkshop,
        toggleWorkshopStatus,
        deleteWorkshop,
        updateSettings,
        uploadMediaFile,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

export function useAdmin(): AdminContextValue {
  const ctx = useContext(AdminContext);
  if (!ctx) {
    throw new Error('useAdmin harus digunakan di dalam AdminProvider');
  }
  return ctx;
}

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
  CanvasElementAssetType,
  FillerAssetFormPayload,
  FillerAssetItem,
  FlowerAssetFormPayload,
  FlowerAssetItem,
  KatalogProduct,
  KatalogProductFormPayload,
  MediaUploadFolder,
  MediaUploadResponse,
  OtherAssetFormPayload,
  OtherAssetItem,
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
  flowerModalAssetType: CanvasElementAssetType;
  editingFlower: FlowerAssetItem | FillerAssetItem | OtherAssetItem | null;
  openCreateFlowerModal: () => void;
  openEditFlowerModal: (flower: FlowerAssetItem) => void;
  openCreateFillerModal: () => void;
  openEditFillerModal: (filler: FillerAssetItem) => void;
  openCreateOtherModal: () => void;
  openEditOtherModal: (other: OtherAssetItem) => void;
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
  fillers: FillerAssetItem[];
  others: OtherAssetItem[];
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

  createFiller: (payload: FillerAssetFormPayload) => Promise<void>;
  updateFiller: (id: string, payload: FillerAssetFormPayload) => Promise<void>;
  toggleFillerStatus: (id: string, isActive: boolean) => Promise<void>;
  deleteFiller: (id: string) => Promise<void>;

  createOther: (payload: OtherAssetFormPayload) => Promise<void>;
  updateOther: (id: string, payload: OtherAssetFormPayload) => Promise<void>;
  toggleOtherStatus: (id: string, isActive: boolean) => Promise<void>;
  deleteOther: (id: string) => Promise<void>;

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
  const [flowerModalAssetType, setFlowerModalAssetType] = useState<CanvasElementAssetType>('flower');
  const [editingFlower, setEditingFlower] = useState<
    FlowerAssetItem | FillerAssetItem | OtherAssetItem | null
  >(null);

  const [isWrappingModalOpen, setIsWrappingModalOpen] = useState(false);
  const [editingWrapping, setEditingWrapping] = useState<WrappingAssetItem | null>(null);

  const [isCatalogModalOpen, setIsCatalogModalOpen] = useState(false);
  const [editingCatalogProduct, setEditingCatalogProduct] = useState<KatalogProduct | null>(null);

  const [isWorkshopModalOpen, setIsWorkshopModalOpen] = useState(false);
  const [editingWorkshop, setEditingWorkshop] = useState<WorkshopSession | null>(null);

  const [flowers, setFlowers] = useState<FlowerAssetItem[]>([]);
  const [fillers, setFillers] = useState<FillerAssetItem[]>([]);
  const [others, setOthers] = useState<OtherAssetItem[]>([]);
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
      const [flw, flr, oth, wrp, cat, ws, stg] = await Promise.all([
        assetAdminService.getFlowers(),
        assetAdminService.getFillers(),
        assetAdminService.getOthers(),
        assetAdminService.getWrappings(),
        catalogAdminService.getCatalogProducts(),
        workshopAdminService.getWorkshops(),
        settingsAdminService.getSettings(),
      ]);
      setFlowers(flw);
      setFillers(flr);
      setOthers(oth);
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
    setFlowerModalAssetType('flower');
    setEditingFlower(null);
    setIsFlowerModalOpen(true);
  };

  const openEditFlowerModal = (flower: FlowerAssetItem) => {
    setFlowerModalAssetType('flower');
    setEditingFlower(flower);
    setIsFlowerModalOpen(true);
  };

  const openCreateFillerModal = () => {
    setActiveSection('assets');
    setAssetsSubTab('fillers');
    setFlowerModalAssetType('filler');
    setEditingFlower(null);
    setIsFlowerModalOpen(true);
  };

  const openEditFillerModal = (filler: FillerAssetItem) => {
    setFlowerModalAssetType('filler');
    setEditingFlower(filler);
    setIsFlowerModalOpen(true);
  };

  const openCreateOtherModal = () => {
    setActiveSection('assets');
    setAssetsSubTab('others');
    setFlowerModalAssetType('other');
    setEditingFlower(null);
    setIsFlowerModalOpen(true);
  };

  const openEditOtherModal = (other: OtherAssetItem) => {
    setFlowerModalAssetType('other');
    setEditingFlower(other);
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

  const createFiller = async (payload: FillerAssetFormPayload) => {
    const created = await assetAdminService.createFiller(payload);
    setFillers((prev) => [created, ...prev]);
    toast.success(`Aset filler "${created.name}" berhasil ditambahkan.`);
  };

  const updateFiller = async (id: string, payload: FillerAssetFormPayload) => {
    const updated = await assetAdminService.updateFiller(id, payload);
    setFillers((prev) => prev.map((item) => (item.id === id ? updated : item)));
    toast.success(`Perubahan filler "${updated.name}" disimpan.`);
  };

  const toggleFillerStatus = async (id: string, isActive: boolean) => {
    const updated = await assetAdminService.toggleFillerStatus(id, isActive);
    setFillers((prev) => prev.map((item) => (item.id === id ? updated : item)));
    toast.success(`${updated.name} kini ${isActive ? 'aktif' : 'nonaktif'} di kanvas customer.`);
  };

  const deleteFiller = async (id: string) => {
    const target = fillers.find((f) => f.id === id);
    await assetAdminService.deleteFiller(id);
    setFillers((prev) => prev.filter((item) => item.id !== id));
    toast.success(target ? `Aset filler "${target.name}" dihapus.` : 'Aset filler dihapus.');
  };

  const createOther = async (payload: OtherAssetFormPayload) => {
    const created = await assetAdminService.createOther(payload);
    setOthers((prev) => [created, ...prev]);
    toast.success(`Aset other "${created.name}" berhasil ditambahkan.`);
  };

  const updateOther = async (id: string, payload: OtherAssetFormPayload) => {
    const updated = await assetAdminService.updateOther(id, payload);
    setOthers((prev) => prev.map((item) => (item.id === id ? updated : item)));
    toast.success(`Perubahan aset "${updated.name}" disimpan.`);
  };

  const toggleOtherStatus = async (id: string, isActive: boolean) => {
    const updated = await assetAdminService.toggleOtherStatus(id, isActive);
    setOthers((prev) => prev.map((item) => (item.id === id ? updated : item)));
    toast.success(`${updated.name} kini ${isActive ? 'aktif' : 'nonaktif'} di kanvas customer.`);
  };

  const deleteOther = async (id: string) => {
    const target = others.find((o) => o.id === id);
    await assetAdminService.deleteOther(id);
    setOthers((prev) => prev.filter((item) => item.id !== id));
    toast.success(target ? `Aset other "${target.name}" dihapus.` : 'Aset other dihapus.');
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
        flowerModalAssetType,
        editingFlower,
        openCreateFlowerModal,
        openEditFlowerModal,
        openCreateFillerModal,
        openEditFillerModal,
        openCreateOtherModal,
        openEditOtherModal,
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
        fillers,
        others,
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
        createFiller,
        updateFiller,
        toggleFillerStatus,
        deleteFiller,
        createOther,
        updateOther,
        toggleOtherStatus,
        deleteOther,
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

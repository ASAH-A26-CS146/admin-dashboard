export interface AdminAppEnvConfig {
  appEnv: 'development' | 'production' | 'test';
  isDev: boolean;
  isProd: boolean;
  apiBaseUrl: string | null;
  adminAuthApiUrl: string | null;
  adminFlowersApiUrl: string | null;
  adminFillersApiUrl: string | null;
  adminOthersApiUrl: string | null;
  adminWrappingsApiUrl: string | null;
  adminCatalogApiUrl: string | null;
  adminWorkshopsApiUrl: string | null;
  adminSettingsApiUrl: string | null;
  adminUploadApiUrl: string | null;
  aiHealthApiUrl: string | null;
  apiTimeoutMs: number;
}

export type AdminNavigationSection =
  | 'overview'
  | 'assets'
  | 'catalog'
  | 'workshops'
  | 'settings';

export type AssetsSubTab = 'flowers' | 'fillers' | 'others' | 'wrappings';

export type CanvasElementAssetType = 'flower' | 'filler' | 'other';

export interface ApiResponseEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
}

export type ApiErrorCode =
  | 'TIMEOUT'
  | 'NETWORK_OFFLINE'
  | 'UNAUTHORIZED'
  | 'SERVER_ERROR'
  | 'CLIENT_ERROR'
  | 'PARSE_ERROR'
  | 'CONFIG_MISSING';

export class ApiClientError extends Error {
  public readonly code: ApiErrorCode;
  public readonly statusCode?: number;
  public readonly isRetryable: boolean;

  constructor(
    message: string,
    code: ApiErrorCode,
    statusCode?: number,
    isRetryable = false
  ) {
    super(message);
    this.name = 'ApiClientError';
    this.code = code;
    this.statusCode = statusCode;
    this.isRetryable = isRetryable;
  }
}

export interface AdminProfile {
  id: string;
  name: string;
  email: string;
  role: 'owner' | 'admin';
}

export interface AdminAuthLoginRequest {
  email: string;
  password: string;
}

export interface AdminAuthSessionResponse {
  token: string;
  expiresAt: string;
  admin: AdminProfile;
}

export type MediaUploadFolder =
  | 'flowers'
  | 'fillers'
  | 'others'
  | 'wrappings'
  | 'catalog'
  | 'workshops';

export interface MediaUploadResponse {
  url: string;
  width: number;
  height: number;
  mimeType: string;
  sizeBytes: number;
}

export interface FlowerAssetItem {
  id: string;
  name: string;
  imageUrl: string;
  thumbnailUrl: string | null;
  unitPrice: number;
  defaultHeightPx: number;
  isActive: boolean;
  updatedAt: string;
}

export type FlowerAssetFormPayload = Omit<FlowerAssetItem, 'id' | 'updatedAt'>;

export interface FillerAssetItem {
  id: string;
  name: string;
  imageUrl: string;
  thumbnailUrl: string | null;
  unitPrice: number;
  defaultHeightPx: number;
  isActive: boolean;
  updatedAt: string;
}

export type FillerAssetFormPayload = Omit<FillerAssetItem, 'id' | 'updatedAt'>;

export interface OtherAssetItem {
  id: string;
  name: string;
  imageUrl: string;
  thumbnailUrl: string | null;
  unitPrice: number;
  defaultHeightPx: number;
  isActive: boolean;
  updatedAt: string;
}

export type OtherAssetFormPayload = Omit<OtherAssetItem, 'id' | 'updatedAt'>;

export interface WrappingAssetItem {
  id: string;
  name: string;
  frontImageUrl: string;
  backImageUrl: string;
  thumbnailUrl: string | null;
  frontLayerOpacity: number;
  basePrice: number;
  isActive: boolean;
  updatedAt: string;
}

export type WrappingAssetFormPayload = Omit<WrappingAssetItem, 'id' | 'updatedAt'>;
export type CreateWrappingPayload = WrappingAssetFormPayload;
export type UpdateWrappingPayload = WrappingAssetFormPayload;

export interface FlowerIncludedItem {
  name: string;
  quantity: number;
}

export type KatalogFlowerComposition = FlowerIncludedItem;

export interface BuilderPresetItem {
  type: 'flower' | 'filler' | 'other';
  assetId: string;
  x: number;
  y: number;
  scale?: number;
  rotation?: number;
  zIndex?: number;
}

export interface BuilderPreset {
  wrappingId?: string | null;
  items: BuilderPresetItem[];
}

export interface KatalogProduct {
  id: string;
  imageUrl: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  price: number;
  discountPrice?: number | null;
  currency: 'IDR';
  category: string;
  occasion: string[];
  tags: string[];
  flowersIncluded: FlowerIncludedItem[];
  wrappingColor: string;
  size: string;
  builderPreset?: BuilderPreset | null;
  isActive: boolean;
  updatedAt: string;
}

export type KatalogProductFormPayload = Omit<KatalogProduct, 'id' | 'updatedAt'>;

export interface WorkshopSession {
  id: string;
  title: string;
  bannerImageUrl: string;
  description: string;
  dateLabel: string;
  timeLabel: string;
  location: string;
  price: number;
  includes: string[];
  isActive: boolean;
  updatedAt: string;
}

export type WorkshopSessionFormPayload = Omit<WorkshopSession, 'id' | 'updatedAt'>;

export interface StoreProfileConfig {
  brandName: string;
  whatsappNumber: string;
  studioAddress: string;
  operationalHours: string;
}

export interface PricingRulesConfig {
  baseArrangementFee: number;
  smallScaleMax: number;
  mediumScaleMax: number;
  smallWrappingMultiplier: number;
  mediumWrappingMultiplier: number;
  largeWrappingMultiplier: number;
  priceRangeTolerancePercent: number;
}

export interface AiAssistantConfig {
  welcomeMessage: string;
  defaultSuggestedFollowUps: string[];
}

export interface AdminStoreSettings {
  storeProfile: StoreProfileConfig;
  pricingRules: PricingRulesConfig;
  aiAssistantConfig: AiAssistantConfig;
  updatedAt: string;
}

export type AdminStoreSettingsPayload = Omit<AdminStoreSettings, 'updatedAt'>;

export interface AiHealthStatus {
  status: string;
  model_loaded?: boolean;
  catalog_source?: string;
  catalog_count?: number;
}

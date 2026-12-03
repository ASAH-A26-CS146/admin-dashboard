import { env } from '../config/env';
import {
  FlowerAssetFormPayload,
  FlowerAssetItem,
  WrappingAssetFormPayload,
  WrappingAssetItem,
} from '../types/admin.types';
import { apiClient } from './apiClient';

function normalizeWrappingAsset(item: WrappingAssetItem): WrappingAssetItem {
  const rawOpacity = item.frontLayerOpacity;
  const frontLayerOpacity =
    typeof rawOpacity === 'number' && !Number.isNaN(rawOpacity)
      ? Math.min(1, Math.max(0, rawOpacity))
      : 1;
  return {
    ...item,
    frontLayerOpacity,
  };
}

class AssetAdminService {
  // Flowers
  public async getFlowers(): Promise<FlowerAssetItem[]> {
    return apiClient.get<FlowerAssetItem[]>(env.adminFlowersApiUrl);
  }

  public async createFlower(payload: FlowerAssetFormPayload): Promise<FlowerAssetItem> {
    return apiClient.post<FlowerAssetItem>(env.adminFlowersApiUrl, payload);
  }

  public async updateFlower(
    id: string,
    payload: FlowerAssetFormPayload
  ): Promise<FlowerAssetItem> {
    const url = env.adminFlowersApiUrl ? `${env.adminFlowersApiUrl}/${id}` : null;
    return apiClient.put<FlowerAssetItem>(url, payload);
  }

  public async toggleFlowerStatus(id: string, isActive: boolean): Promise<FlowerAssetItem> {
    const url = env.adminFlowersApiUrl ? `${env.adminFlowersApiUrl}/${id}/status` : null;
    return apiClient.patch<FlowerAssetItem>(url, { isActive });
  }

  public async deleteFlower(id: string): Promise<void> {
    const url = env.adminFlowersApiUrl ? `${env.adminFlowersApiUrl}/${id}` : null;
    await apiClient.delete<null>(url);
  }

  // Wrappings
  public async getWrappings(): Promise<WrappingAssetItem[]> {
    const items = await apiClient.get<WrappingAssetItem[]>(env.adminWrappingsApiUrl);
    return items.map(normalizeWrappingAsset);
  }

  public async createWrapping(payload: WrappingAssetFormPayload): Promise<WrappingAssetItem> {
    const created = await apiClient.post<WrappingAssetItem>(env.adminWrappingsApiUrl, payload);
    return normalizeWrappingAsset(created);
  }

  public async updateWrapping(
    id: string,
    payload: WrappingAssetFormPayload
  ): Promise<WrappingAssetItem> {
    const url = env.adminWrappingsApiUrl ? `${env.adminWrappingsApiUrl}/${id}` : null;
    const updated = await apiClient.put<WrappingAssetItem>(url, payload);
    return normalizeWrappingAsset(updated);
  }

  public async toggleWrappingStatus(id: string, isActive: boolean): Promise<WrappingAssetItem> {
    const url = env.adminWrappingsApiUrl ? `${env.adminWrappingsApiUrl}/${id}/status` : null;
    const updated = await apiClient.patch<WrappingAssetItem>(url, { isActive });
    return normalizeWrappingAsset(updated);
  }

  public async deleteWrapping(id: string): Promise<void> {
    const url = env.adminWrappingsApiUrl ? `${env.adminWrappingsApiUrl}/${id}` : null;
    await apiClient.delete<null>(url);
  }
}

export const assetAdminService = new AssetAdminService();

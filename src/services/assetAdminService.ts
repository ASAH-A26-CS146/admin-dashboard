import { env } from '../config/env';
import {
  FlowerAssetFormPayload,
  FlowerAssetItem,
  WrappingAssetFormPayload,
  WrappingAssetItem,
} from '../types/admin.types';
import { apiClient } from './apiClient';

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
    return apiClient.get<WrappingAssetItem[]>(env.adminWrappingsApiUrl);
  }

  public async createWrapping(payload: WrappingAssetFormPayload): Promise<WrappingAssetItem> {
    return apiClient.post<WrappingAssetItem>(env.adminWrappingsApiUrl, payload);
  }

  public async updateWrapping(
    id: string,
    payload: WrappingAssetFormPayload
  ): Promise<WrappingAssetItem> {
    const url = env.adminWrappingsApiUrl ? `${env.adminWrappingsApiUrl}/${id}` : null;
    return apiClient.put<WrappingAssetItem>(url, payload);
  }

  public async toggleWrappingStatus(id: string, isActive: boolean): Promise<WrappingAssetItem> {
    const url = env.adminWrappingsApiUrl ? `${env.adminWrappingsApiUrl}/${id}/status` : null;
    return apiClient.patch<WrappingAssetItem>(url, { isActive });
  }

  public async deleteWrapping(id: string): Promise<void> {
    const url = env.adminWrappingsApiUrl ? `${env.adminWrappingsApiUrl}/${id}` : null;
    await apiClient.delete<null>(url);
  }
}

export const assetAdminService = new AssetAdminService();

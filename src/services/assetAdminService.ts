import { env } from '../config/env';
import {
  FillerAssetFormPayload,
  FillerAssetItem,
  FlowerAssetFormPayload,
  FlowerAssetItem,
  OtherAssetFormPayload,
  OtherAssetItem,
  WrappingAssetFormPayload,
  WrappingAssetItem,
} from '../types/admin.types';
import { apiClient } from './apiClient';

function normalizeCanvasElement<T extends { defaultHeightPx?: number }>(
  item: T,
  fallbackHeight: number
): T {
  const rawHeight = item.defaultHeightPx;
  const defaultHeightPx =
    typeof rawHeight === 'number' && !Number.isNaN(rawHeight) && rawHeight > 0
      ? rawHeight
      : fallbackHeight;
  return {
    ...item,
    defaultHeightPx,
  };
}

function normalizeWrappingAsset(item: WrappingAssetItem): WrappingAssetItem {
  const rawOpacity = item.frontLayerOpacity;
  const frontLayerOpacity =
    typeof rawOpacity === 'number' && !Number.isNaN(rawOpacity)
      ? Math.min(1, Math.max(0, rawOpacity))
      : 1;
  const thumbnailUrl =
    typeof item.thumbnailUrl === 'string' && item.thumbnailUrl.trim()
      ? item.thumbnailUrl.trim()
      : null;
  return {
    ...item,
    thumbnailUrl,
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

  // Fillers
  public async getFillers(): Promise<FillerAssetItem[]> {
    const items = await apiClient.get<FillerAssetItem[]>(env.adminFillersApiUrl);
    return items.map((item) => normalizeCanvasElement(item, 140));
  }

  public async createFiller(payload: FillerAssetFormPayload): Promise<FillerAssetItem> {
    const body: FillerAssetFormPayload = {
      ...payload,
      defaultHeightPx:
        typeof payload.defaultHeightPx === 'number' && !Number.isNaN(payload.defaultHeightPx)
          ? payload.defaultHeightPx
          : 140,
    };
    const created = await apiClient.post<FillerAssetItem>(env.adminFillersApiUrl, body);
    return normalizeCanvasElement(created, 140);
  }

  public async updateFiller(
    id: string,
    payload: FillerAssetFormPayload
  ): Promise<FillerAssetItem> {
    const url = env.adminFillersApiUrl ? `${env.adminFillersApiUrl}/${id}` : null;
    const body: FillerAssetFormPayload = {
      ...payload,
      defaultHeightPx:
        typeof payload.defaultHeightPx === 'number' && !Number.isNaN(payload.defaultHeightPx)
          ? payload.defaultHeightPx
          : 140,
    };
    const updated = await apiClient.put<FillerAssetItem>(url, body);
    return normalizeCanvasElement(updated, 140);
  }

  public async toggleFillerStatus(id: string, isActive: boolean): Promise<FillerAssetItem> {
    const url = env.adminFillersApiUrl ? `${env.adminFillersApiUrl}/${id}/status` : null;
    const updated = await apiClient.patch<FillerAssetItem>(url, { isActive });
    return normalizeCanvasElement(updated, 140);
  }

  public async deleteFiller(id: string): Promise<void> {
    const url = env.adminFillersApiUrl ? `${env.adminFillersApiUrl}/${id}` : null;
    await apiClient.delete<null>(url);
  }

  // Others
  public async getOthers(): Promise<OtherAssetItem[]> {
    const items = await apiClient.get<OtherAssetItem[]>(env.adminOthersApiUrl);
    return items.map((item) => normalizeCanvasElement(item, 120));
  }

  public async createOther(payload: OtherAssetFormPayload): Promise<OtherAssetItem> {
    const body: OtherAssetFormPayload = {
      ...payload,
      defaultHeightPx:
        typeof payload.defaultHeightPx === 'number' && !Number.isNaN(payload.defaultHeightPx)
          ? payload.defaultHeightPx
          : 120,
    };
    const created = await apiClient.post<OtherAssetItem>(env.adminOthersApiUrl, body);
    return normalizeCanvasElement(created, 120);
  }

  public async updateOther(id: string, payload: OtherAssetFormPayload): Promise<OtherAssetItem> {
    const url = env.adminOthersApiUrl ? `${env.adminOthersApiUrl}/${id}` : null;
    const body: OtherAssetFormPayload = {
      ...payload,
      defaultHeightPx:
        typeof payload.defaultHeightPx === 'number' && !Number.isNaN(payload.defaultHeightPx)
          ? payload.defaultHeightPx
          : 120,
    };
    const updated = await apiClient.put<OtherAssetItem>(url, body);
    return normalizeCanvasElement(updated, 120);
  }

  public async toggleOtherStatus(id: string, isActive: boolean): Promise<OtherAssetItem> {
    const url = env.adminOthersApiUrl ? `${env.adminOthersApiUrl}/${id}/status` : null;
    const updated = await apiClient.patch<OtherAssetItem>(url, { isActive });
    return normalizeCanvasElement(updated, 120);
  }

  public async deleteOther(id: string): Promise<void> {
    const url = env.adminOthersApiUrl ? `${env.adminOthersApiUrl}/${id}` : null;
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

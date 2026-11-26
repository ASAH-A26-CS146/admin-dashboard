import { env } from '../config/env';
import { KatalogProduct, KatalogProductFormPayload } from '../types/admin.types';
import { apiClient } from './apiClient';

class CatalogAdminService {
  public async getCatalogProducts(): Promise<KatalogProduct[]> {
    return apiClient.get<KatalogProduct[]>(env.adminCatalogApiUrl);
  }

  public async createCatalogProduct(payload: KatalogProductFormPayload): Promise<KatalogProduct> {
    return apiClient.post<KatalogProduct>(env.adminCatalogApiUrl, payload);
  }

  public async updateCatalogProduct(
    id: string,
    payload: KatalogProductFormPayload
  ): Promise<KatalogProduct> {
    const url = env.adminCatalogApiUrl ? `${env.adminCatalogApiUrl}/${id}` : null;
    return apiClient.put<KatalogProduct>(url, payload);
  }

  public async toggleCatalogProductStatus(
    id: string,
    isActive: boolean
  ): Promise<KatalogProduct> {
    const url = env.adminCatalogApiUrl ? `${env.adminCatalogApiUrl}/${id}/status` : null;
    return apiClient.patch<KatalogProduct>(url, { isActive });
  }

  public async deleteCatalogProduct(id: string): Promise<void> {
    const url = env.adminCatalogApiUrl ? `${env.adminCatalogApiUrl}/${id}` : null;
    await apiClient.delete<null>(url);
  }
}

export const catalogAdminService = new CatalogAdminService();

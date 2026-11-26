import { env } from '../config/env';
import { AdminStoreSettings, AdminStoreSettingsPayload } from '../types/admin.types';
import { apiClient } from './apiClient';

class SettingsAdminService {
  public async getSettings(): Promise<AdminStoreSettings> {
    return apiClient.get<AdminStoreSettings>(env.adminSettingsApiUrl);
  }

  public async updateSettings(payload: AdminStoreSettingsPayload): Promise<AdminStoreSettings> {
    return apiClient.put<AdminStoreSettings>(env.adminSettingsApiUrl, payload);
  }
}

export const settingsAdminService = new SettingsAdminService();

import { env } from '../config/env';
import {
  AdminAuthLoginRequest,
  AdminAuthSessionResponse,
  AdminProfile,
  ApiClientError,
} from '../types/admin.types';
import { apiClient } from './apiClient';

class AuthService {
  public getStoredToken(): string | null {
    return apiClient.getAuthToken();
  }

  public clearSession(): void {
    apiClient.setAuthToken(null);
  }

  public async login(payload: AdminAuthLoginRequest): Promise<AdminAuthSessionResponse> {
    if (!env.adminAuthApiUrl) {
      throw new ApiClientError(
        'Endpoint autentikasi belum dikonfigurasi. Periksa VITE_API_BASE_URL.',
        'CONFIG_MISSING'
      );
    }

    const res = await apiClient.post<AdminAuthSessionResponse>(
      `${env.adminAuthApiUrl}/login`,
      payload,
      { skipAuth: true }
    );
    apiClient.setAuthToken(res.token);
    return res;
  }

  public async getCurrentAdmin(): Promise<AdminProfile> {
    const token = apiClient.getAuthToken();
    if (!token) {
      throw new ApiClientError('Token sesi tidak ditemukan.', 'UNAUTHORIZED', 401);
    }

    if (!env.adminAuthApiUrl) {
      throw new ApiClientError(
        'Endpoint autentikasi belum dikonfigurasi. Periksa VITE_API_BASE_URL.',
        'CONFIG_MISSING'
      );
    }

    const res = await apiClient.get<{ admin: AdminProfile }>(`${env.adminAuthApiUrl}/me`);
    return res.admin;
  }

  public async logout(): Promise<void> {
    try {
      if (env.adminAuthApiUrl && apiClient.getAuthToken()) {
        await apiClient.post<null>(`${env.adminAuthApiUrl}/logout`);
      }
    } finally {
      apiClient.setAuthToken(null);
    }
  }
}

export const authService = new AuthService();

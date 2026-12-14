import axios, { AxiosInstance } from 'axios';
import { env } from '../config/env';
import { ApiClientError, ApiResponseEnvelope } from '../types/admin.types';

const AUTH_TOKEN_STORAGE_KEY = 'bloomcraft_admin_auth_token_v1';

type UnauthorizedCallback = () => void;

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  headers?: Record<string, string>;
  isMultipart?: boolean;
  skipAuth?: boolean;
}

class ApiClient {
  private unauthorizedHandler: UnauthorizedCallback | null = null;
  private http: AxiosInstance;

  constructor() {
    this.http = axios.create({
      timeout: env.apiTimeoutMs,
      headers: {
        Accept: 'application/json',
      },
      validateStatus: () => true,
      transformResponse: [(data: unknown) => data],
    });
  }

  public getAuthToken(): string | null {
    try {
      return localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
    } catch {
      return null;
    }
  }

  public setAuthToken(token: string | null): void {
    try {
      if (token) {
        localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
      } else {
        localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }

  public onUnauthorized(handler: UnauthorizedCallback): void {
    this.unauthorizedHandler = handler;
  }

  private async request<T>(url: string | null, options: RequestOptions = {}): Promise<T> {
    if (!url) {
      throw new ApiClientError(
        'URL endpoint API belum dikonfigurasi. Periksa VITE_API_BASE_URL pada file .env Anda.',
        'CONFIG_MISSING',
        undefined,
        false
      );
    }

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      throw new ApiClientError(
        'Koneksi internet terputus. Periksa jaringan Anda dan coba lagi.',
        'NETWORK_OFFLINE',
        undefined,
        true
      );
    }

    const token = options.skipAuth ? null : this.getAuthToken();
    const headers: Record<string, string> = {
      Accept: 'application/json',
      ...(options.headers || {}),
    };

    if (!options.isMultipart && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

    if (token && !headers.Authorization) {
      headers.Authorization = `Bearer ${token}`;
    }

    try {
      const response = await this.http.request<string>({
        url,
        method: options.method || 'GET',
        headers,
        data: options.body,
        timeout: env.apiTimeoutMs,
      });

      const isOk = response.status >= 200 && response.status < 300;
      let parsedJson: ApiResponseEnvelope<T> | null = null;
      const rawText = typeof response.data === 'string' ? response.data : '';
      const contentLength = response.headers?.['content-length'];
      const hasBody = response.status !== 204 && contentLength !== '0' && rawText.trim().length > 0;

      if (hasBody) {
        try {
          parsedJson = JSON.parse(rawText) as ApiResponseEnvelope<T>;
        } catch {
          if (response.status === 401) {
            if (!options.skipAuth) {
              this.setAuthToken(null);
              this.unauthorizedHandler?.();
            }
            throw new ApiClientError(
              'Sesi Anda telah berakhir. Silakan masuk kembali.',
              'UNAUTHORIZED',
              401,
              false
            );
          }
          throw new ApiClientError(
            'Format respons dari server tidak valid.',
            'PARSE_ERROR',
            response.status,
            false
          );
        }
      }

      if (response.status === 401) {
        const message =
          parsedJson?.message ||
          (options.skipAuth
            ? 'Email atau kata sandi tidak sesuai.'
            : 'Sesi Anda telah berakhir. Silakan masuk kembali.');

        if (!options.skipAuth) {
          this.setAuthToken(null);
          this.unauthorizedHandler?.();
        }
        throw new ApiClientError(message, 'UNAUTHORIZED', 401, false);
      }

      if (!isOk || (parsedJson && !parsedJson.success)) {
        const fallbackByStatus =
          response.status === 409
            ? 'Slug produk sudah digunakan. Gunakan slug lain yang unik.'
            : response.status === 413
            ? 'Ukuran file melebihi batas maksimum 5 MB. Kompres gambar terlebih dahulu lalu coba lagi.'
            : response.status === 415
            ? 'Format file tidak didukung. Aset kanvas wajib menggunakan gambar PNG atau WEBP berlatar transparan.'
            : response.status === 422
            ? 'Data yang dikirim belum memenuhi aturan validasi.'
            : response.status === 429
            ? 'Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi.'
            : response.status === 503
            ? 'Layanan sementara tidak tersedia. Silakan coba lagi beberapa saat lagi.'
            : `Permintaan gagal dengan kode status ${response.status}.`;

        const message = parsedJson?.message || fallbackByStatus;

        if (response.status === 429) {
          throw new ApiClientError(message, 'CLIENT_ERROR', 429, true);
        }

        if (response.status >= 500) {
          throw new ApiClientError(message, 'SERVER_ERROR', response.status, true);
        }

        throw new ApiClientError(message, 'CLIENT_ERROR', response.status, false);
      }

      return (parsedJson ? parsedJson.data : null) as T;
    } catch (err) {
      if (err instanceof ApiClientError) {
        throw err;
      }

      if (
        axios.isAxiosError(err) &&
        (err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT' || err.code === 'ERR_CANCELED')
      ) {
        throw new ApiClientError(
          'Waktu tunggu permintaan habis (timeout). Silakan coba lagi.',
          'TIMEOUT',
          undefined,
          true
        );
      }

      throw new ApiClientError(
        'Gagal terhubung ke server API. Periksa koneksi jaringan Anda.',
        'NETWORK_OFFLINE',
        undefined,
        true
      );
    }
  }

  public async get<T>(url: string | null): Promise<T> {
    return this.request<T>(url, { method: 'GET' });
  }

  public async post<T>(
    url: string | null,
    body?: unknown,
    options?: Pick<RequestOptions, 'skipAuth'>
  ): Promise<T> {
    return this.request<T>(url, {
      method: 'POST',
      body,
      skipAuth: options?.skipAuth,
    });
  }

  public async put<T>(url: string | null, body: unknown): Promise<T> {
    return this.request<T>(url, {
      method: 'PUT',
      body,
    });
  }

  public async patch<T>(url: string | null, body: unknown): Promise<T> {
    return this.request<T>(url, {
      method: 'PATCH',
      body,
    });
  }

  public async delete<T>(url: string | null): Promise<T> {
    return this.request<T>(url, { method: 'DELETE' });
  }

  public async upload<T>(url: string | null, formData: FormData): Promise<T> {
    return this.request<T>(url, {
      method: 'POST',
      body: formData,
      isMultipart: true,
    });
  }
}

export const apiClient = new ApiClient();

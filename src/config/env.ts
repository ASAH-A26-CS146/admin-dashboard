import { AdminAppEnvConfig } from '../types/admin.types';

function sanitizeHttpUrl(rawUrl: unknown): string | null {
  if (typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return trimmed.replace(/\/+$/, '');
  } catch {
    return null;
  }
}

function parseTimeoutMs(rawVal: unknown, fallback = 15000): number {
  const num = Number(rawVal);
  if (Number.isNaN(num)) return fallback;
  return Math.min(60000, Math.max(1000, Math.round(num)));
}

function resolveEndpointUrl(
  overrideRaw: unknown,
  baseUrl: string | null,
  defaultPath: string
): string | null {
  const explicitUrl = sanitizeHttpUrl(overrideRaw);
  if (explicitUrl) return explicitUrl;
  if (!baseUrl) return null;
  const cleanPath = defaultPath.startsWith('/') ? defaultPath : `/${defaultPath}`;
  return `${baseUrl}${cleanPath}`;
}

const DEFAULT_API_BASE_URL = 'https://apibloom.perdfolio.space/api/v1';

function createEnvConfig(): AdminAppEnvConfig {
  const rawMode = import.meta.env.MODE;
  const appEnv: AdminAppEnvConfig['appEnv'] =
    rawMode === 'production' ? 'production' : rawMode === 'test' ? 'test' : 'development';

  const isDev = appEnv === 'development';
  const isProd = appEnv === 'production';

  const apiBaseUrl = sanitizeHttpUrl(import.meta.env.VITE_API_BASE_URL) ?? DEFAULT_API_BASE_URL;

  const adminAuthApiUrl = resolveEndpointUrl(
    import.meta.env.VITE_ADMIN_AUTH_API_URL,
    apiBaseUrl,
    '/admin/auth'
  );
  const adminFlowersApiUrl = resolveEndpointUrl(
    import.meta.env.VITE_ADMIN_FLOWERS_API_URL,
    apiBaseUrl,
    '/admin/assets/flowers'
  );
  const adminFillersApiUrl = resolveEndpointUrl(
    import.meta.env.VITE_ADMIN_FILLERS_API_URL,
    apiBaseUrl,
    '/admin/assets/fillers'
  );
  const adminOthersApiUrl = resolveEndpointUrl(
    import.meta.env.VITE_ADMIN_OTHERS_API_URL,
    apiBaseUrl,
    '/admin/assets/others'
  );
  const adminWrappingsApiUrl = resolveEndpointUrl(
    import.meta.env.VITE_ADMIN_WRAPPINGS_API_URL,
    apiBaseUrl,
    '/admin/assets/wrappings'
  );
  const adminCatalogApiUrl = resolveEndpointUrl(
    import.meta.env.VITE_ADMIN_CATALOG_API_URL,
    apiBaseUrl,
    '/admin/catalog'
  );
  const adminWorkshopsApiUrl = resolveEndpointUrl(
    import.meta.env.VITE_ADMIN_WORKSHOPS_API_URL,
    apiBaseUrl,
    '/admin/workshops'
  );
  const adminSettingsApiUrl = resolveEndpointUrl(
    import.meta.env.VITE_ADMIN_SETTINGS_API_URL,
    apiBaseUrl,
    '/admin/settings'
  );
  const adminUploadApiUrl = resolveEndpointUrl(
    import.meta.env.VITE_ADMIN_UPLOAD_API_URL,
    apiBaseUrl,
    '/admin/media/upload'
  );
  const aiHealthApiUrl = resolveEndpointUrl(
    import.meta.env.VITE_AI_HEALTH_API_URL,
    apiBaseUrl,
    '/ai/health'
  );

  const apiTimeoutMs = parseTimeoutMs(import.meta.env.VITE_API_TIMEOUT_MS, 15000);

  return Object.freeze({
    appEnv,
    isDev,
    isProd,
    apiBaseUrl,
    adminAuthApiUrl,
    adminFlowersApiUrl,
    adminFillersApiUrl,
    adminOthersApiUrl,
    adminWrappingsApiUrl,
    adminCatalogApiUrl,
    adminWorkshopsApiUrl,
    adminSettingsApiUrl,
    adminUploadApiUrl,
    aiHealthApiUrl,
    apiTimeoutMs,
  });
}

export const env: AdminAppEnvConfig = createEnvConfig();

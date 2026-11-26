export interface ImageDimensions {
  width: number;
  height: number;
}

export interface FileValidationResult {
  valid: boolean;
  error?: string;
  warning?: string;
}

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export function validateImageFile(
  file: File,
  requireTransparentFormat = false
): FileValidationResult {
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: 'Ukuran file melebihi batas maksimum 5 MB.',
    };
  }

  if (requireTransparentFormat) {
    const isAllowedTransparent = file.type === 'image/png' || file.type === 'image/webp';
    if (!isAllowedTransparent) {
      return {
        valid: false,
        error: 'Aset kanvas wajib menggunakan format PNG atau WEBP berlatar transparan.',
      };
    }
    return { valid: true };
  }

  const isAllowedGeneral =
    file.type === 'image/png' || file.type === 'image/webp' || file.type === 'image/jpeg';
  if (!isAllowedGeneral) {
    return {
      valid: false,
      error: 'Format file harus berupa PNG, WEBP, atau JPG.',
    };
  }

  return { valid: true };
}

export function checkUrlFormatWarning(
  url: string,
  requireTransparentFormat = false
): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;

  if (requireTransparentFormat) {
    const lower = trimmed.toLowerCase();
    const isDataPngOrWebp =
      lower.startsWith('data:image/png') || lower.startsWith('data:image/webp');
    const hasTransparentExt = lower.includes('.png') || lower.includes('.webp');

    if (!isDataPngOrWebp && !hasTransparentExt) {
      return 'Disarankan menggunakan gambar berformat PNG atau WEBP berlatar transparan untuk elemen kanvas.';
    }
  }

  return null;
}

export function readImageDimensions(src: string): Promise<ImageDimensions | null> {
  return new Promise((resolve) => {
    if (!src || !src.trim()) {
      resolve(null);
      return;
    }

    const img = new Image();
    img.onload = () => {
      resolve({
        width: img.naturalWidth || img.width,
        height: img.naturalHeight || img.height,
      });
    };
    img.onerror = () => {
      resolve(null);
    };
    img.src = src;
  });
}

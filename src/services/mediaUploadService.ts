import { env } from '../config/env';
import { MediaUploadFolder, MediaUploadResponse } from '../types/admin.types';
import { apiClient } from './apiClient';

class MediaUploadService {
  public async uploadImage(
    file: File,
    folder: MediaUploadFolder
  ): Promise<MediaUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);

    return apiClient.upload<MediaUploadResponse>(env.adminUploadApiUrl, formData);
  }
}

export const mediaUploadService = new MediaUploadService();

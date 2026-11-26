import { env } from '../config/env';
import { WorkshopSession, WorkshopSessionFormPayload } from '../types/admin.types';
import { apiClient } from './apiClient';

class WorkshopAdminService {
  public async getWorkshops(): Promise<WorkshopSession[]> {
    return apiClient.get<WorkshopSession[]>(env.adminWorkshopsApiUrl);
  }

  public async createWorkshop(payload: WorkshopSessionFormPayload): Promise<WorkshopSession> {
    return apiClient.post<WorkshopSession>(env.adminWorkshopsApiUrl, payload);
  }

  public async updateWorkshop(
    id: string,
    payload: WorkshopSessionFormPayload
  ): Promise<WorkshopSession> {
    const url = env.adminWorkshopsApiUrl ? `${env.adminWorkshopsApiUrl}/${id}` : null;
    return apiClient.put<WorkshopSession>(url, payload);
  }

  public async toggleWorkshopStatus(id: string, isActive: boolean): Promise<WorkshopSession> {
    const url = env.adminWorkshopsApiUrl ? `${env.adminWorkshopsApiUrl}/${id}/status` : null;
    return apiClient.patch<WorkshopSession>(url, { isActive });
  }

  public async deleteWorkshop(id: string): Promise<void> {
    const url = env.adminWorkshopsApiUrl ? `${env.adminWorkshopsApiUrl}/${id}` : null;
    await apiClient.delete<null>(url);
  }
}

export const workshopAdminService = new WorkshopAdminService();

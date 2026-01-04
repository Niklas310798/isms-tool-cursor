import { api } from './client';

export const measuresApi = {
  getAll: (filters?: { status?: string; assignedTo?: string }, token?: string | null) => {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.assignedTo) params.append('assignedTo', filters.assignedTo);
    return api.request(`/measures?${params.toString()}`, {}, token);
  },
  getOne: (id: string, token?: string | null) => api.request(`/measures/${id}`, {}, token),
  create: (data: any, token?: string | null) =>
    api.request('/measures', {
      method: 'POST',
      body: JSON.stringify(data),
    }, token),
  update: (id: string, data: any, token?: string | null) =>
    api.request(`/measures/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }, token),
};


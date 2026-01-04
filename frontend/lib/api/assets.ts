import { api } from './client';

export const assetsApi = {
  getAll: (verbundId: string, token?: string | null) => api.request(`/assets/verbund/${verbundId}`, {}, token),
  getOne: (id: string, token?: string | null) => api.request(`/assets/${id}`, {}, token),
  create: (data: any, token?: string | null) =>
    api.request('/assets', {
      method: 'POST',
      body: JSON.stringify(data),
    }, token),
  update: (id: string, data: any, token?: string | null) =>
    api.request(`/assets/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }, token),
};


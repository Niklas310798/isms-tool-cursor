import { api } from './client';

export const verbundApi = {
  getAll: (token?: string | null) => api.request('/informationsverbaende', {}, token),
  getOne: (id: string, token?: string | null) => api.request(`/informationsverbaende/${id}`, {}, token),
  create: (data: any, token?: string | null) =>
    api.request('/informationsverbaende', {
      method: 'POST',
      body: JSON.stringify(data),
    }, token),
  getUserVerbaende: (token?: string | null) => api.request('/informationsverbaende/me/access', {}, token),
};


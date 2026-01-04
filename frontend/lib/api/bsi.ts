import { api } from './client';

export const bsiApi = {
  getModules: (token?: string | null) => api.request('/bsi/modules', {}, token),
  getModule: (id: string, token?: string | null) => api.request(`/bsi/modules/${id}`, {}, token),
  getSuggestions: (assetId: string, token?: string | null) => api.request(`/bsi/assets/${assetId}/suggestions`, {}, token),
  assignModule: (assetId: string, moduleId: string, token?: string | null) =>
    api.request(`/bsi/assets/${assetId}/assignments`, {
      method: 'POST',
      body: JSON.stringify({ moduleId }),
    }, token),
  getImplementations: (assignmentId: string, token?: string | null) =>
    api.request(`/bsi/assignments/${assignmentId}/implementations`, {}, token),
  batchUpdateImplementations: (assignmentId: string, updates: any[], token?: string | null) =>
    api.request(`/bsi/assignments/${assignmentId}/implementations/batch`, {
      method: 'POST',
      body: JSON.stringify({ updates }),
    }, token),
};


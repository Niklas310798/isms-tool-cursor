import { api } from './client';

export const protectionNeedsApi = {
  getProtectionNeed: (assetId: string, token?: string | null) => api.request(`/protection-needs/assets/${assetId}`, {}, token),
  setProtectionNeed: (assetId: string, data: any, token?: string | null) =>
    api.request(`/protection-needs/assets/${assetId}`, {
      method: 'POST',
      body: JSON.stringify(data),
    }, token),
  getInheritableAssets: (assetId: string, token?: string | null) =>
    api.request(`/protection-needs/assets/${assetId}/inheritable`, {}, token),
  inherit: (assetId: string, data: any, token?: string | null) =>
    api.request(`/protection-needs/assets/${assetId}/inherit`, {
      method: 'POST',
      body: JSON.stringify(data),
    }, token),
};


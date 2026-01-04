'use client';

import { useAuth } from '@clerk/nextjs';
import { useMemo } from 'react';
import { assetsApi } from '../api/assets';
import { bsiApi } from '../api/bsi';
import { protectionNeedsApi } from '../api/protection-needs';
import { measuresApi } from '../api/measures';
import { verbundApi } from '../api/verbund';

export function useApi() {
  const { getToken, isLoaded } = useAuth();

  return useMemo(() => {
    const withToken = async <T>(fn: (token: string | null) => Promise<T>): Promise<T> => {
      if (!isLoaded) {
        // Wait a bit for auth to load
        await new Promise(resolve => setTimeout(resolve, 200));
      }
      try {
        const token = await getToken();
        return fn(token);
      } catch (error) {
        console.error('Error getting token:', error);
        // Try without token (might work for some endpoints)
        return fn(null);
      }
    };

    return {
      assets: {
        getAll: (verbundId: string) => withToken((token) => assetsApi.getAll(verbundId, token)),
        getOne: (id: string) => withToken((token) => assetsApi.getOne(id, token)),
        create: (data: any) => withToken((token) => assetsApi.create(data, token)),
        update: (id: string, data: any) => withToken((token) => assetsApi.update(id, data, token)),
      },
      bsi: {
        getModules: () => withToken((token) => bsiApi.getModules(token)),
        getModule: (id: string) => withToken((token) => bsiApi.getModule(id, token)),
        getSuggestions: (assetId: string) => withToken((token) => bsiApi.getSuggestions(assetId, token)),
        assignModule: (assetId: string, moduleId: string) => withToken((token) => bsiApi.assignModule(assetId, moduleId, token)),
        getImplementations: (assignmentId: string) => withToken((token) => bsiApi.getImplementations(assignmentId, token)),
        batchUpdateImplementations: (assignmentId: string, updates: any[]) => withToken((token) => bsiApi.batchUpdateImplementations(assignmentId, updates, token)),
      },
      protectionNeeds: {
        getProtectionNeed: (assetId: string) => withToken((token) => protectionNeedsApi.getProtectionNeed(assetId, token)),
        setProtectionNeed: (assetId: string, data: any) => withToken((token) => protectionNeedsApi.setProtectionNeed(assetId, data, token)),
        getInheritableAssets: (assetId: string) => withToken((token) => protectionNeedsApi.getInheritableAssets(assetId, token)),
        inherit: (assetId: string, data: any) => withToken((token) => protectionNeedsApi.inherit(assetId, data, token)),
      },
      measures: {
        getAll: (filters?: { status?: string; assignedTo?: string }) => withToken((token) => measuresApi.getAll(filters, token)),
        getOne: (id: string) => withToken((token) => measuresApi.getOne(id, token)),
        create: (data: any) => withToken((token) => measuresApi.create(data, token)),
        update: (id: string, data: any) => withToken((token) => measuresApi.update(id, data, token)),
      },
      verbund: {
        getAll: () => withToken((token) => verbundApi.getAll(token)),
        getOne: (id: string) => withToken((token) => verbundApi.getOne(id, token)),
        create: (data: any) => withToken((token) => verbundApi.create(data, token)),
        getUserVerbaende: () => withToken((token) => verbundApi.getUserVerbaende(token)),
      },
    };
  }, [getToken, isLoaded]);
}


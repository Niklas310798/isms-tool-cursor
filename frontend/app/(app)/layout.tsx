'use client';

import { ReactNode, useEffect } from 'react';
import { AppLayout } from '@/components/layouts/AppLayout';
import { useVerbundStore } from '@/lib/stores/verbund-store';
import { useQuery } from '@tanstack/react-query';
import { useApi } from '@/lib/hooks/use-api';
import { useUser, useAuth } from '@clerk/nextjs';

export default function AppRouteLayout({ children }: { children: ReactNode }) {
  const { user, isLoaded: userLoaded } = useUser();
  const { isLoaded: authLoaded } = useAuth();
  const api = useApi();
  const { currentVerbund, setCurrentVerbund } = useVerbundStore();

  const { data: verbaende } = useQuery({
    queryKey: ['user-verbaende', user?.id],
    queryFn: () => api.verbund.getUserVerbaende(),
    enabled: !!user && userLoaded && authLoaded,
  });

  useEffect(() => {
    if (verbaende && verbaende.length > 0 && !currentVerbund) {
      const defaultVerbund = verbaende.find((v: any) => v.isDefault) || verbaende[0];
      setCurrentVerbund(defaultVerbund);
    }
  }, [verbaende, currentVerbund, setCurrentVerbund]);

  return <AppLayout>{children}</AppLayout>;
}


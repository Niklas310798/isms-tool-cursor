'use client';

import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ClerkProvider } from '@clerk/nextjs';
import { Toaster } from 'sonner';

const clerkPublishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
const hasValidClerkKey = clerkPublishableKey && 
                        clerkPublishableKey !== 'pk_test_xxxxx' && 
                        clerkPublishableKey.startsWith('pk_');

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000, // 1 minute
        refetchOnWindowFocus: false,
      },
    },
  }));

  const content = hasValidClerkKey ? (
    <ClerkProvider>
      {children}
    </ClerkProvider>
  ) : (
    children
  );

  return (
    <QueryClientProvider client={queryClient}>
      {content}
      <Toaster />
    </QueryClientProvider>
  );
}


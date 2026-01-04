'use client';

import { useQuery } from '@tanstack/react-query';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useVerbundStore } from '@/lib/stores/verbund-store';
import { useApi } from '@/lib/hooks/use-api';
import { useUser, useAuth } from '@clerk/nextjs';
import { Package, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { cn } from '@/lib/utils';

interface VerbundSelectorProps {
  variant?: 'sidebar' | 'header';
}

export function VerbundSelector({ variant = 'header' }: VerbundSelectorProps = {}) {
  const { user, isLoaded: userLoaded } = useUser();
  const { isLoaded: authLoaded } = useAuth();
  const api = useApi();
  const { currentVerbund, setCurrentVerbund } = useVerbundStore();

  const { data: verbaende, isLoading, error } = useQuery({
    queryKey: ['user-verbaende', user?.id],
    queryFn: async () => {
      try {
        console.log('[VerbundSelector] Loading verbaende...', { userId: user?.id, userLoaded, authLoaded });
        const result = await api.verbund.getUserVerbaende();
        console.log('[VerbundSelector] Verbaende loaded:', result);
        return result;
      } catch (err) {
        console.error('[VerbundSelector] Error loading verbaende:', err);
        if (err instanceof Error) {
          console.error('[VerbundSelector] Error message:', err.message);
          console.error('[VerbundSelector] Error stack:', err.stack);
        }
        throw err;
      }
    },
    enabled: !!user && userLoaded && authLoaded,
    retry: 1,
    retryDelay: 1000,
  });

  const isSidebar = variant === 'sidebar';

  if (isLoading) {
    return (
      <div className={cn(
        "h-10 animate-pulse rounded-md",
        isSidebar ? "bg-slate-800 w-full" : "bg-muted w-64"
      )} />
    );
  }

  if (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unbekannter Fehler';
    const isNetworkError = errorMessage.includes('Netzwerkfehler') || errorMessage.includes('fetch');
    const displayMessage = isNetworkError 
      ? 'Backend nicht erreichbar' 
      : errorMessage.length > 50 
        ? errorMessage.substring(0, 50) + '...' 
        : errorMessage;
    
    return (
      <div 
        className={cn(
          "flex items-center gap-2 text-sm cursor-help",
          isSidebar ? "text-red-400" : "text-destructive"
        )}
        title={errorMessage}
      >
        <AlertCircle className="h-4 w-4" />
        <span>{displayMessage}</span>
      </div>
    );
  }

  if (!verbaende || verbaende.length === 0) {
    return (
      <div className={cn(
        "flex items-center gap-2 text-sm",
        isSidebar ? "text-slate-400" : "text-muted-foreground"
      )}>
        <Package className="h-4 w-4" />
        <span>Kein Verbund verfügbar</span>
      </div>
    );
  }

  // Set default verbund if not set
  if (verbaende.length > 0 && !currentVerbund) {
    const defaultVerbund = verbaende.find((v: any) => v.isDefault) || verbaende[0];
    setCurrentVerbund(defaultVerbund);
  }

  return (
    <Select
      value={currentVerbund?.id || verbaende[0]?.id || ''}
      onValueChange={(id) => {
        const verbund = verbaende.find((v: any) => v.id === id);
        if (verbund) {
          setCurrentVerbund(verbund);
        }
      }}
    >
      <SelectTrigger className={cn(
        isSidebar 
          ? "w-full bg-slate-800 border-slate-700 text-white hover:bg-slate-750 focus:ring-orange-500 h-9" 
          : "w-48 h-9"
      )}>
        <SelectValue placeholder="Verbund wählen...">
          <span className={isSidebar ? "font-semibold" : ""}>
            {currentVerbund?.name || verbaende[0]?.name || 'Verbund wählen...'}
          </span>
        </SelectValue>
      </SelectTrigger>
      <SelectContent className={isSidebar ? "bg-slate-800 border-slate-700" : ""}>
        {verbaende.map((verbund: any) => (
          <SelectItem 
            key={verbund.id} 
            value={verbund.id}
            className={isSidebar ? "text-white hover:bg-slate-700 focus:bg-slate-700" : ""}
          >
            <div className="flex items-center gap-2">
              <span>{verbund.name}</span>
              {verbund.isDefault && (
                <Badge variant="secondary" className={cn(
                  "text-xs",
                  isSidebar ? "bg-slate-700 text-slate-300" : ""
                )}>
                  Standard
                </Badge>
              )}
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}


'use client';

import { useQuery } from '@tanstack/react-query';
import { useApi } from '@/lib/hooks/use-api';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export function ModuleSuggestionList({
  assetId,
  onSelect,
  onClose,
}: {
  assetId: string;
  onSelect: (moduleId: string) => void;
  onClose: () => void;
}) {
  const api = useApi();
  
  const { data: suggestions, isLoading } = useQuery({
    queryKey: ['module-suggestions', assetId],
    queryFn: () => api.bsi.getSuggestions(assetId),
  });

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Modul-Vorschläge</DialogTitle>
        </DialogHeader>

        <div className="space-y-2 max-h-96 overflow-y-auto">
          {isLoading && <div>Lade Vorschläge...</div>}
          {suggestions && suggestions.length > 0 ? (
            suggestions.map((suggestion: any) => (
              <div
                key={suggestion.moduleId}
                className="flex items-center justify-between p-3 border rounded hover:bg-muted"
              >
                <div>
                  <div className="font-medium">{suggestion.moduleName}</div>
                  <div className="text-sm text-muted-foreground">{suggestion.reason}</div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">
                    {Math.round(suggestion.confidence * 100)}%
                  </Badge>
                  <Button
                    size="sm"
                    onClick={() => {
                      onSelect(suggestion.moduleId);
                    }}
                  >
                    Zuweisen
                  </Button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">Keine Vorschläge verfügbar</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}


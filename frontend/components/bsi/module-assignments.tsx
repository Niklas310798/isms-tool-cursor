'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useApi } from '@/lib/hooks/use-api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { ModuleSuggestionList } from './module-suggestion-list';
import { toast } from 'sonner';

export function ModuleAssignments({ assetId, assignments }: { assetId: string; assignments: any[] }) {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const api = useApi();
  const queryClient = useQueryClient();

  const assignMutation = useMutation({
    mutationFn: (moduleId: string) => api.bsi.assignModule(assetId, moduleId),
    onSuccess: () => {
      toast.success('Modul erfolgreich zugewiesen');
      setShowSuggestions(false);
      queryClient.invalidateQueries({ queryKey: ['asset', assetId] });
    },
    onError: () => {
      toast.error('Zuweisung fehlgeschlagen');
    },
  });

  if (assignments.length === 0) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">Noch keine Module zugewiesen</p>
        <Button onClick={() => setShowSuggestions(true)} variant="outline">
          Module vorschlagen
        </Button>
        {showSuggestions && (
          <ModuleSuggestionList
            assetId={assetId}
            onSelect={(moduleId) => assignMutation.mutate(moduleId)}
            onClose={() => setShowSuggestions(false)}
          />
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {assignments.map((assignment: any) => (
        <div key={assignment.id} className="flex items-center justify-between p-2 border rounded">
          <div>
            <Link href={`/assets/${assetId}/modules/${assignment.moduleId}`}>
              <Button variant="link" className="p-0 h-auto">
                {assignment.module.identifier} - {assignment.module.title}
              </Button>
            </Link>
            <div className="text-xs text-muted-foreground mt-1">
              Fortschritt: {Math.round(assignment.completionRate * 100)}%
            </div>
          </div>
          <Badge variant={assignment.status === 'COMPLETED' ? 'default' : 'secondary'}>
            {assignment.status}
          </Badge>
        </div>
      ))}
      <Button onClick={() => setShowSuggestions(true)} variant="outline" size="sm">
        Weitere Module zuweisen
      </Button>
      {showSuggestions && (
        <ModuleSuggestionList
          assetId={assetId}
          onSelect={(moduleId) => assignMutation.mutate(moduleId)}
          onClose={() => setShowSuggestions(false)}
        />
      )}
    </div>
  );
}


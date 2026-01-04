'use client';

import { useState, useEffect } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useApi } from '@/lib/hooks/use-api';
import { toast } from 'sonner';

interface InheritModalProps {
  sourceAsset: {
    id: string;
    name: string;
    protectionNeed: {
      confidentiality: string;
      integrity: string;
      availability: string;
    };
  };
  open: boolean;
  onClose: () => void;
}

export function InheritModal({ sourceAsset, open, onClose }: InheritModalProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const api = useApi();

  const { data: targets, isLoading } = useQuery({
    queryKey: ['inheritable-assets', sourceAsset.id],
    queryFn: () => api.protectionNeeds.getInheritableAssets(sourceAsset.id),
    enabled: open,
  });

  const inheritMutation = useMutation({
    mutationFn: (data: any) => api.protectionNeeds.inherit(sourceAsset.id, data),
    onSuccess: (result) => {
      if (result.pendingApproval > 0) {
        toast.warning(
          `${result.pendingApproval} Vererbungen benötigen Freigabe von Verbund-Admins`
        );
      }
      toast.success(`${result.completed} Vererbungen abgeschlossen`);
      onClose();
    },
    onError: () => {
      toast.error('Vererbung fehlgeschlagen');
    },
  });

  const toggleSelection = (assetId: string) => {
    setSelected(prev => {
      const newSet = new Set(prev);
      if (newSet.has(assetId)) {
        newSet.delete(assetId);
      } else {
        newSet.add(assetId);
      }
      return newSet;
    });
  };

  const handleInherit = () => {
    inheritMutation.mutate({
      targetAssetIds: Array.from(selected),
      inheritConfidentiality: true,
      inheritIntegrity: true,
      inheritAvailability: true,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            Schutzbedarf vererben von "{sourceAsset.name}"
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex gap-2">
            <Badge variant="outline">
              V: {sourceAsset.protectionNeed.confidentiality}
            </Badge>
            <Badge variant="outline">
              I: {sourceAsset.protectionNeed.integrity}
            </Badge>
            <Badge variant="outline">
              A: {sourceAsset.protectionNeed.availability}
            </Badge>
          </div>

          <div className="space-y-2 max-h-96 overflow-y-auto">
            <h3 className="font-medium">Vererben auf:</h3>

            {isLoading && <div>Lade Assets...</div>}

            {targets?.processes && targets.processes.length > 0 && (
              <div>
                <div className="font-medium text-sm text-muted-foreground mb-2">
                  Geschäftsprozesse ({targets.processes.length})
                </div>
                {targets.processes.map((process: any) => (
                  <div
                    key={process.id}
                    className="flex items-center gap-2 p-2 hover:bg-muted rounded"
                  >
                    <Checkbox
                      checked={selected.has(process.id)}
                      onCheckedChange={() => toggleSelection(process.id)}
                    />
                    <span>{process.name}</span>
                  </div>
                ))}
              </div>
            )}

            {targets?.itSystems && targets.itSystems.length > 0 && (
              <div>
                <div className="font-medium text-sm text-muted-foreground mb-2">
                  IT-Systeme ({targets.itSystems.length})
                </div>
                {targets.itSystems.map((system: any) => (
                  <div
                    key={system.id}
                    className="flex items-center gap-2 p-2 hover:bg-muted rounded"
                  >
                    <Checkbox
                      checked={selected.has(system.id)}
                      onCheckedChange={() => toggleSelection(system.id)}
                    />
                    <span>{system.name}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Abbrechen
          </Button>
          <Button
            onClick={handleInherit}
            disabled={selected.size === 0 || inheritMutation.isPending}
          >
            {inheritMutation.isPending
              ? 'Vererbe...'
              : `Vererben (${selected.size} Assets)`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}


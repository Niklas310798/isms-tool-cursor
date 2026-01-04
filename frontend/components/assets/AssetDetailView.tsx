'use client';

import { useQuery } from '@tanstack/react-query';
import { useApi } from '@/lib/hooks/use-api';
import { PageHeader } from '@/components/shared/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CIABadges } from '@/components/protection-needs/cia-badges';
import { InheritModal } from '@/components/protection-needs/inherit-modal';
import { ModuleAssignments } from '@/components/bsi/module-assignments';
import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export function AssetDetailView({ assetId }: { assetId: string }) {
  const [showInheritModal, setShowInheritModal] = useState(false);
  const api = useApi();

  const { data: asset, isLoading } = useQuery({
    queryKey: ['asset', assetId],
    queryFn: () => api.assets.getOne(assetId),
  });

  const { data: protectionNeed } = useQuery({
    queryKey: ['protection-need', assetId],
    queryFn: () => api.protectionNeeds.getProtectionNeed(assetId),
    enabled: !!asset,
  });

  const assignments = asset?.moduleAssignments || [];

  if (isLoading) {
    return <div>Lade Asset...</div>;
  }

  if (!asset) {
    return <div>Asset nicht gefunden</div>;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={asset.name}
        subtitle={asset.description}
        actions={
          <Link href="/assets">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Zurück
            </Button>
          </Link>
        }
      />

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Schutzbedarf (CIA)</CardTitle>
          </CardHeader>
          <CardContent>
            {protectionNeed ? (
              <div className="space-y-4">
                <CIABadges protectionNeed={protectionNeed} />
                <Button onClick={() => setShowInheritModal(true)} variant="outline">
                  Schutzbedarf vererben
                </Button>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Noch kein Schutzbedarf definiert</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>BSI Module</CardTitle>
          </CardHeader>
          <CardContent>
            <ModuleAssignments assetId={assetId} assignments={assignments} />
          </CardContent>
        </Card>
      </div>

      {protectionNeed && (
        <InheritModal
          sourceAsset={asset}
          open={showInheritModal}
          onClose={() => setShowInheritModal(false)}
        />
      )}
    </div>
  );
}


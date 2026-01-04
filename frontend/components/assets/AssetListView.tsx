'use client';

import { PageHeader } from '@/components/shared/PageHeader';
import { AssetList } from './asset-list';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import Link from 'next/link';

export function AssetListView() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Assets"
        subtitle="Verwalten Sie Ihre IT-Systeme, Informationen und Geschäftsprozesse"
        actions={
          <Link href="/assets/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Neues Asset
            </Button>
          </Link>
        }
      />

      <AssetList />
    </div>
  );
}


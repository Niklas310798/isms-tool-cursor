'use client';

import { PageHeader } from '@/components/shared/PageHeader';
import { MeasuresList } from './measures-list';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

export function MeasuresListView() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Maßnahmen"
        subtitle="Verwalten Sie offene Maßnahmen und deren Fortschritt"
        actions={
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Neue Maßnahme
          </Button>
        }
      />
      <MeasuresList />
    </div>
  );
}


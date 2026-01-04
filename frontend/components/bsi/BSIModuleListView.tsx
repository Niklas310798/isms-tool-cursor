'use client';

import { PageHeader } from '@/components/shared/PageHeader';
import { BSIModuleList } from './module-list';

export function BSIModuleListView() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="BSI IT-Grundschutz Module"
        subtitle="Übersicht aller verfügbaren BSI Module"
      />
      <BSIModuleList />
    </div>
  );
}


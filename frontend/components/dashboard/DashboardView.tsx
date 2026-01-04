'use client';

import { PageHeader } from '@/components/shared/PageHeader';
import { StatsOverview } from './StatsOverview';
import { QuickActions } from './QuickActions';
import { RecentActivity } from './RecentActivity';
import { OpenMeasuresWidget } from './OpenMeasuresWidget';
import { useVerbundStore } from '@/lib/stores/verbund-store';

export function DashboardView() {
  const { currentVerbund } = useVerbundStore();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        subtitle={currentVerbund ? `Übersicht für ${currentVerbund.name}` : 'Übersicht über Ihre ISMS-Implementierung'}
      />

      <StatsOverview />

      <div className="grid gap-6 md:grid-cols-2">
        <QuickActions />
        <RecentActivity />
      </div>

      <OpenMeasuresWidget />
    </div>
  );
}


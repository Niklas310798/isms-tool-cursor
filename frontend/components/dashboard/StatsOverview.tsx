'use client';

import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useApi } from '@/lib/hooks/use-api';
import { useVerbundStore } from '@/lib/stores/verbund-store';
import { Package, FileText, CheckSquare, TrendingUp } from 'lucide-react';

export function StatsOverview() {
  const { currentVerbund } = useVerbundStore();
  const api = useApi();

  const { data: assets } = useQuery({
    queryKey: ['assets', currentVerbund?.id],
    queryFn: () => currentVerbund ? api.assets.getAll(currentVerbund.id) : Promise.resolve([]),
    enabled: !!currentVerbund,
  });

  const { data: measures } = useQuery({
    queryKey: ['measures'],
    queryFn: () => api.measures.getAll(),
  });

  const { data: modules } = useQuery({
    queryKey: ['bsi-modules'],
    queryFn: () => api.bsi.getModules(),
  });

  const activeAssets = assets?.filter((a: any) => a.status === 'ACTIVE').length || 0;
  const openMeasures = measures?.filter((m: any) => m.status === 'OPEN' || m.status === 'IN_PROGRESS').length || 0;
  const assignedModules = assets?.reduce((acc: number, asset: any) => {
    return acc + (asset.moduleAssignments?.length || 0);
  }, 0) || 0;

  // Calculate completion rate
  const totalAssignments = assets?.reduce((acc: number, asset: any) => {
    return acc + (asset.moduleAssignments?.length || 0);
  }, 0) || 0;
  const completedAssignments = assets?.reduce((acc: number, asset: any) => {
    const completed = asset.moduleAssignments?.filter((a: any) => a.status === 'COMPLETED').length || 0;
    return acc + completed;
  }, 0) || 0;
  const completionRate = totalAssignments > 0 
    ? Math.round((completedAssignments / totalAssignments) * 100) 
    : 0;

  const stats = [
    {
      label: 'Assets',
      value: activeAssets,
      icon: Package,
      color: 'text-blue-600',
    },
    {
      label: 'Bausteine',
      value: assignedModules,
      icon: FileText,
      color: 'text-green-600',
    },
    {
      label: 'Offen',
      value: openMeasures,
      icon: CheckSquare,
      color: 'text-orange-600',
    },
    {
      label: 'Umgesetzt',
      value: `${completionRate}%`,
      icon: TrendingUp,
      color: 'text-purple-600',
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.label}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {stat.label}
            </CardTitle>
            <stat.icon className={`h-4 w-4 ${stat.color}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}


'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity } from 'lucide-react';

export function RecentActivity() {
  // TODO: Implement activity feed from API
  const activities: any[] = [];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Letzte Aktivitäten</CardTitle>
      </CardHeader>
      <CardContent>
        {activities.length > 0 ? (
          <div className="space-y-3">
            {activities.map((activity, index) => (
              <div key={index} className="flex items-start gap-3 text-sm">
                <Activity className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div>
                  <p>{activity.message}</p>
                  <p className="text-xs text-muted-foreground">{activity.timestamp}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Noch keine Aktivitäten</p>
        )}
      </CardContent>
    </Card>
  );
}


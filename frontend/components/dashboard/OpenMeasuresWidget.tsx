'use client';

import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useApi } from '@/lib/hooks/use-api';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, CheckCircle } from 'lucide-react';

export function OpenMeasuresWidget() {
  const api = useApi();
  
  const { data: measures } = useQuery({
    queryKey: ['measures', 'open'],
    queryFn: () => api.measures.getAll({ status: 'OPEN' }),
  });

  const openMeasures = measures?.filter((m: any) => 
    m.status === 'OPEN' || m.status === 'IN_PROGRESS'
  ).slice(0, 5) || [];

  const overdueMeasures = openMeasures.filter((m: any) => {
    if (!m.dueDate) return false;
    return new Date(m.dueDate) < new Date();
  });

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Offene Maßnahmen {openMeasures.length > 0 && `(${openMeasures.length})`}</CardTitle>
        <Link href="/measures">
          <Button variant="ghost" size="sm">
            Alle anzeigen →
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        {openMeasures.length > 0 ? (
          <div className="space-y-3">
            {openMeasures.map((measure: any) => {
              const isOverdue = measure.dueDate && new Date(measure.dueDate) < new Date();
              return (
                <Link key={measure.id} href={`/measures/${measure.id}`}>
                  <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted transition-colors">
                    <div className="flex items-center gap-3 flex-1">
                      {isOverdue ? (
                        <AlertTriangle className="h-5 w-5 text-destructive" />
                      ) : (
                        <CheckCircle className="h-5 w-5 text-muted-foreground" />
                      )}
                      <div className="flex-1">
                        <p className="font-medium text-sm">{measure.title}</p>
                        {measure.dueDate && (
                          <p className="text-xs text-muted-foreground">
                            Fällig: {new Date(measure.dueDate).toLocaleDateString('de-DE')}
                            {isOverdue && (
                              <Badge variant="destructive" className="ml-2">
                                Überfällig
                              </Badge>
                            )}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Keine offenen Maßnahmen</p>
        )}
      </CardContent>
    </Card>
  );
}


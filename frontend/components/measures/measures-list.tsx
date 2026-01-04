'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useApi } from '@/lib/hooks/use-api';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { MeasureForm } from './measure-form';

export function MeasuresList() {
  const [showCreate, setShowCreate] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const api = useApi();

  const { data: measures, isLoading } = useQuery({
    queryKey: ['measures', statusFilter],
    queryFn: () => api.measures.getAll(statusFilter ? { status: statusFilter } : undefined),
  });

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      OPEN: 'default',
      IN_PROGRESS: 'secondary',
      COMPLETED: 'outline',
      BLOCKED: 'destructive',
      CANCELLED: 'outline',
    };
    return <Badge variant={variants[status] || 'outline'}>{status}</Badge>;
  };

  const getPriorityBadge = (priority: string) => {
    const colors: Record<string, string> = {
      LOW: 'bg-blue-100 text-blue-800',
      MEDIUM: 'bg-yellow-100 text-yellow-800',
      HIGH: 'bg-orange-100 text-orange-800',
      CRITICAL: 'bg-red-100 text-red-800',
    };
    return (
      <Badge className={colors[priority] || ''}>
        {priority}
      </Badge>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <Button variant={statusFilter === '' ? 'default' : 'outline'} onClick={() => setStatusFilter('')}>
            Alle
          </Button>
          <Button variant={statusFilter === 'OPEN' ? 'default' : 'outline'} onClick={() => setStatusFilter('OPEN')}>
            Offen
          </Button>
          <Button variant={statusFilter === 'IN_PROGRESS' ? 'default' : 'outline'} onClick={() => setStatusFilter('IN_PROGRESS')}>
            In Bearbeitung
          </Button>
        </div>
        <Button onClick={() => setShowCreate(true)}>Neue Maßnahme</Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Titel</TableHead>
              <TableHead>Priorität</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Fällig</TableHead>
              <TableHead>Fortschritt</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <TableRow>
                <TableCell colSpan={5} className="text-center">
                  Lade Maßnahmen...
                </TableCell>
              </TableRow>
            )}
            {measures && measures.length > 0 ? (
              measures.map((measure: any) => (
                <TableRow key={measure.id}>
                  <TableCell className="font-medium">{measure.title}</TableCell>
                  <TableCell>{getPriorityBadge(measure.priority)}</TableCell>
                  <TableCell>{getStatusBadge(measure.status)}</TableCell>
                  <TableCell>
                    {measure.dueDate ? new Date(measure.dueDate).toLocaleDateString('de-DE') : '-'}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="w-24 bg-muted rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full"
                          style={{ width: `${measure.progressPercent}%` }}
                        />
                      </div>
                      <span className="text-sm">{measure.progressPercent}%</span>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  Keine Maßnahmen gefunden
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {showCreate && (
        <Dialog open={showCreate} onOpenChange={setShowCreate}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Neue Maßnahme</DialogTitle>
            </DialogHeader>
            <MeasureForm onClose={() => setShowCreate(false)} />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}


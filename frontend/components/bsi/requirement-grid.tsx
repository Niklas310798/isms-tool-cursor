'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  ColumnDef,
} from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useApi } from '@/lib/hooks/use-api';
import { toast } from 'sonner';
import { PageHeader } from '@/components/shared/PageHeader';

interface RequirementRow {
  id: string;
  identifier: string;
  title: string;
  level: string;
  status: string;
  implementationText: string;
  responsibleUserId: string | null;
  dueDate: string | null;
  checkQuestions: Array<{
    id: string;
    text: string;
    answer: string | null;
    status: string;
  }>;
}

export function RequirementGrid({ assetId, moduleId }: { assetId: string; moduleId: string }) {
  const [data, setData] = useState<RequirementRow[]>([]);
  const [hasChanges, setHasChanges] = useState(false);
  const queryClient = useQueryClient();
  const api = useApi();

  // Find assignment first - get from asset
  const { data: asset } = useQuery({
    queryKey: ['asset', assetId],
    queryFn: () => api.assets.getOne(assetId),
  });

  const assignments = asset?.moduleAssignments?.find((a: any) => a.moduleId === moduleId);

  const { data: implementations } = useQuery({
    queryKey: ['implementations', assignments?.id],
    queryFn: () => assignments ? api.bsi.getImplementations(assignments.id) : Promise.resolve([]),
    enabled: !!assignments,
  });

  useEffect(() => {
    if (implementations) {
      setData(implementations.map((impl: any) => ({
        id: impl.id,
        identifier: impl.requirement.identifier,
        title: impl.requirement.title,
        level: impl.requirement.level,
        status: impl.status,
        implementationText: impl.implementationText || '',
        responsibleUserId: impl.responsibleUserId,
        dueDate: impl.dueDate,
        checkQuestions: impl.checkQuestions || [],
      })));
    }
  }, [implementations]);

  const saveMutation = useMutation({
    mutationFn: (updates: any[]) => {
      if (!assignments) throw new Error('Assignment not found');
      return api.bsi.batchUpdateImplementations(assignments.id, updates);
    },
    onSuccess: () => {
      toast.success('Änderungen gespeichert');
      setHasChanges(false);
      queryClient.invalidateQueries({ queryKey: ['implementations', assignments?.id] });
    },
    onError: () => {
      toast.error('Speichern fehlgeschlagen');
    },
  });

  const columns: ColumnDef<RequirementRow>[] = [
    {
      accessorKey: 'identifier',
      header: 'ID',
      cell: ({ row }) => (
        <div className="font-mono text-sm">{row.original.identifier}</div>
      ),
    },
    {
      accessorKey: 'title',
      header: 'Anforderung',
      cell: ({ row }) => (
        <div className="max-w-md">
          <div className="font-medium">{row.original.title}</div>
          <Badge variant="outline" className="mt-1">
            {row.original.level}
          </Badge>
        </div>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const requirementId = row.original.id;
        return (
          <Select
            value={row.original.status}
            onValueChange={(value) => {
              updateCell(requirementId, 'status', value);
            }}
          >
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="NOT_IMPLEMENTED">Nicht umgesetzt</SelectItem>
              <SelectItem value="PARTIALLY_IMPLEMENTED">Teilweise umgesetzt</SelectItem>
              <SelectItem value="IMPLEMENTED">Umgesetzt</SelectItem>
              <SelectItem value="NOT_APPLICABLE">Nicht anwendbar</SelectItem>
            </SelectContent>
          </Select>
        );
      },
    },
    {
      accessorKey: 'implementationText',
      header: 'Umsetzungsbeschreibung',
      cell: ({ row }) => {
        const requirementId = row.original.id;
        return (
          <Input
            value={row.original.implementationText || ''}
            onChange={(e) => {
              updateCell(requirementId, 'implementationText', e.target.value);
            }}
            placeholder="Beschreibung..."
            className="w-full"
          />
        );
      },
    },
    {
      accessorKey: 'checkQuestions',
      header: 'Prüffragen',
      cell: ({ row }) => {
        const count = row.original.checkQuestions.length;
        const answered = row.original.checkQuestions.filter(
          q => q.status === 'ANSWERED'
        ).length;
        return (
          <Badge variant="secondary">
            {answered}/{count} beantwortet
          </Badge>
        );
      },
    },
  ];

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const updateCell = (requirementId: string, field: string, value: any) => {
    setData(prev =>
      prev.map(row =>
        row.id === requirementId ? { ...row, [field]: value } : row
      )
    );
    setHasChanges(true);
  };

  const handleSave = async () => {
    if (!assignments) return;

    const updates = data.map(row => ({
      requirementId: row.id,
      status: row.status,
      implementationText: row.implementationText,
      responsibleUserId: row.responsibleUserId,
      dueDate: row.dueDate,
    }));

    saveMutation.mutate(updates);
  };

  if (!assignments) {
    return <div>Lade Zuweisung...</div>;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Anforderungen umsetzen"
        subtitle={`Asset: ${asset?.name || 'Lade...'} - Modul: ${assignments?.module?.title || 'Lade...'}`}
        actions={
          hasChanges && (
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => window.location.reload()}>
                Verwerfen
              </Button>
              <Button onClick={handleSave} disabled={saveMutation.isPending}>
                {saveMutation.isPending ? 'Speichert...' : 'Alle Änderungen speichern'}
              </Button>
            </div>
          )
        }
      />

      {hasChanges && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-center justify-between">
          <p className="text-sm text-amber-900">
            ⚠️ Sie haben nicht gespeicherte Änderungen
          </p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => window.location.reload()}>
              Verwerfen
            </Button>
            <Button size="sm" onClick={handleSave} disabled={saveMutation.isPending}>
              {saveMutation.isPending ? 'Speichert...' : 'Speichern'}
            </Button>
          </div>
        </div>
      )}

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map(header => (
                  <TableHead key={header.id}>
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map(row => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map(cell => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}


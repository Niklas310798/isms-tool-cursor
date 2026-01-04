'use client';

import { useQuery } from '@tanstack/react-query';
import { useApi } from '@/lib/hooks/use-api';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export function BSIModuleList() {
  const api = useApi();
  
  const { data: modules, isLoading } = useQuery({
    queryKey: ['bsi-modules'],
    queryFn: () => api.bsi.getModules(),
  });

  if (isLoading) {
    return <div>Lade Module...</div>;
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Identifier</TableHead>
            <TableHead>Titel</TableHead>
            <TableHead>Layer</TableHead>
            <TableHead>Zuweisungen</TableHead>
            <TableHead className="text-right">Aktionen</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {modules && modules.length > 0 ? (
            modules.map((module: any) => (
              <TableRow key={module.id}>
                <TableCell className="font-mono">{module.identifier}</TableCell>
                <TableCell className="font-medium">{module.title}</TableCell>
                <TableCell>
                  <Badge variant="outline">{module.layer}</Badge>
                </TableCell>
                <TableCell>{module._count?.assetAssignments || 0}</TableCell>
                <TableCell className="text-right">
                  <Link href={`/modules/${module.id}`}>
                    <Button variant="ghost" size="sm">
                      Details
                    </Button>
                  </Link>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground">
                Keine Module gefunden
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}


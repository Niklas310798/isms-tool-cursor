'use client';

import { useQuery } from '@tanstack/react-query';
import { useApi } from '@/lib/hooks/use-api';
import { useVerbundStore } from '@/lib/stores/verbund-store';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Server, FileText, Workflow } from 'lucide-react';

export function AssetList() {
  const { currentVerbund } = useVerbundStore();
  const api = useApi();

  const { data: assets, isLoading } = useQuery({
    queryKey: ['assets', currentVerbund?.id],
    queryFn: () => currentVerbund ? api.assets.getAll(currentVerbund.id) : Promise.resolve([]),
    enabled: !!currentVerbund,
  });

  if (!currentVerbund) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Bitte wählen Sie einen Informationsverbund aus.</p>
      </div>
    );
  }

  if (isLoading) {
    return <div>Lade Assets...</div>;
  }

  const getAssetIcon = (type: string) => {
    switch (type) {
      case 'IT_SYSTEM':
        return <Server className="h-4 w-4" />;
      case 'INFORMATION':
        return <FileText className="h-4 w-4" />;
      case 'BUSINESS_PROCESS':
        return <Workflow className="h-4 w-4" />;
      default:
        return null;
    }
  };

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Typ</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Aktionen</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {assets && assets.length > 0 ? (
            assets.map((asset: any) => (
              <TableRow key={asset.id}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {getAssetIcon(asset.type)}
                    <span className="text-sm text-muted-foreground">{asset.type}</span>
                  </div>
                </TableCell>
                <TableCell className="font-medium">{asset.name}</TableCell>
                <TableCell>
                  <span className="text-sm">{asset.status}</span>
                </TableCell>
                <TableCell className="text-right">
                  <Link href={`/assets/${asset.id}`}>
                    <Button variant="ghost" size="sm">
                      Details
                    </Button>
                  </Link>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={4} className="text-center text-muted-foreground">
                Keine Assets gefunden
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}


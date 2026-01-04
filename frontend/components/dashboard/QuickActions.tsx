'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Plus, Package, FileBarChart, Settings } from 'lucide-react';

const actions = [
  { label: 'Neues Asset', href: '/assets/new', icon: Plus },
  { label: 'Assets', href: '/assets', icon: Package },
  { label: 'Berichte', href: '/reports', icon: FileBarChart },
  { label: 'Einstellungen', href: '/settings', icon: Settings },
];

export function QuickActions() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Schnellzugriff</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3">
          {actions.map((action) => (
            <Link key={action.href} href={action.href}>
              <Button variant="outline" className="w-full justify-start h-auto py-3">
                <action.icon className="h-5 w-5 mr-2" />
                {action.label}
              </Button>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}


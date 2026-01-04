'use client';

import { Button } from '@/components/ui/button';
import { Search } from 'lucide-react';

export function SearchButton() {
  return (
    <Button variant="ghost" size="icon" className="relative">
      <Search className="h-5 w-5" />
      <span className="sr-only">Suche</span>
    </Button>
  );
}


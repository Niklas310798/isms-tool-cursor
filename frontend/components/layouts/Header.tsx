'use client';

import { VerbundSelector } from './VerbundSelector';
import { UserMenu } from './UserMenu';
import { Bell, Menu, X, Search, HelpCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useUIStore } from '@/lib/stores/ui-store';
import { usePathname } from 'next/navigation';
import { useVerbundStore } from '@/lib/stores/verbund-store';
import { useMemo } from 'react';

const pageTitles: Record<string, { title: string; subtitle?: string }> = {
  '/dashboard': { title: 'Dashboard' },
  '/assets': { title: 'Assets' },
  '/structure': { title: 'Strukturanalyse' },
  '/modules': { title: 'BSI Bausteine' },
  '/measures': { title: 'Maßnahmen' },
  '/approvals': { title: 'Freigaben' },
  '/reports': { title: 'Berichte' },
  '/settings': { title: 'Einstellungen' },
};

export function Header() {
  // TODO: Get notification count from API
  const notificationCount = 3;
  const { sidebarOpen, toggleSidebar } = useUIStore();
  const pathname = usePathname();
  const { currentVerbund } = useVerbundStore();

  const pageInfo = useMemo(() => {
    // Find matching route
    const route = Object.keys(pageTitles).find(route => 
      pathname === route || pathname?.startsWith(route + '/')
    );
    
    if (route) {
      const info = pageTitles[route];
      return {
        title: info.title,
        subtitle: info.subtitle || (currentVerbund ? `Übersicht für ${currentVerbund.name}` : undefined),
      };
    }
    
    return {
      title: 'Dashboard',
      subtitle: currentVerbund ? `Übersicht für ${currentVerbund.name}` : undefined,
    };
  }, [pathname, currentVerbund]);

  return (
    <header className="h-16 border-b border-border bg-white flex items-center justify-between px-6 sticky top-0 z-10">
      {/* Left Section: Burger + Title */}
      <div className="flex items-center gap-4 flex-1 min-w-0">
        {/* Burger Button - immer sichtbar */}
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
          aria-label="Menü öffnen"
          className="flex-shrink-0"
        >
          {sidebarOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </Button>

        {/* Title & Subtitle */}
        <div className="flex flex-col min-w-0">
          <h1 className="text-lg font-bold text-foreground truncate">{pageInfo.title}</h1>
          {pageInfo.subtitle && (
            <p className="text-sm text-muted-foreground truncate">{pageInfo.subtitle}</p>
          )}
        </div>
      </div>

      {/* Center Section: Search */}
      <div className="flex-1 max-w-md mx-4 hidden md:block">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Suchen..."
            className="pl-9 bg-muted/50 border-muted"
          />
        </div>
      </div>

      {/* Right Section: Verbund Selector + Icons */}
      <div className="flex items-center gap-3 flex-shrink-0">
        {/* Verbund Selector - nur auf größeren Bildschirmen */}
        <div className="hidden lg:block">
          <VerbundSelector variant="header" />
        </div>

        {/* Search Button - nur auf kleineren Bildschirmen */}
        <Button variant="ghost" size="icon" className="md:hidden">
          <Search className="h-5 w-5" />
        </Button>

        {/* Notifications */}
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {notificationCount > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
            >
              {notificationCount}
            </Badge>
          )}
        </Button>

        {/* Help */}
        <Button variant="ghost" size="icon">
          <HelpCircle className="h-5 w-5" />
        </Button>

        {/* User Menu */}
        <UserMenu />
      </div>
    </header>
  );
}


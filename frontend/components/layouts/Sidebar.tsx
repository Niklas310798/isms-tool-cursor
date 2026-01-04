'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Package,
  Network,
  Blocks,
  ClipboardCheck,
  FileBarChart,
  ShieldCheck,
  ChevronDown,
  Building2,
} from 'lucide-react';
import { useUIStore } from '@/lib/stores/ui-store';
import { useEffect } from 'react';
import { VerbundSelector } from './VerbundSelector';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Assets', href: '/assets', icon: Package },
  { name: 'Informationsverbund', href: '/structure', icon: Network },
  { name: 'BSI Bausteine', href: '/modules', icon: Blocks },
  { name: 'Maßnahmen', href: '/measures', icon: ClipboardCheck },
  { name: 'Berichte', href: '/reports', icon: FileBarChart },
];

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarOpen, setSidebarOpen } = useUIStore();

  // Schließe Sidebar beim Navigieren auf kleineren Bildschirmen
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        // Auf großen Bildschirmen immer offen
        setSidebarOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize(); // Initial check

    return () => window.removeEventListener('resize', handleResize);
  }, [setSidebarOpen]);

  const handleLinkClick = () => {
    // Schließe Sidebar auf kleineren Bildschirmen nach Klick
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  return (
    <>
      {/* Overlay für mobile Ansicht */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar - Dunkles Theme */}
      <aside
        className={cn(
          'fixed lg:static inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white flex flex-col transform transition-transform duration-300 ease-in-out shadow-lg',
          // Auf kleineren Bildschirmen: versteckt, außer wenn geöffnet
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
          // Auf größeren Bildschirmen: immer sichtbar
          'lg:translate-x-0'
        )}
      >
        {/* Logo Section - h-16 wie Header */}
        <div className="h-16 border-b border-slate-700/50 flex items-center px-6 flex-shrink-0">
          <Link href="/dashboard" className="flex items-center gap-3" onClick={handleLinkClick}>
            <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="h-6 w-6 text-white" />
            </div>
            <div className="flex flex-col justify-center">
              <span className="font-bold text-lg leading-tight">ISMS Platform</span>
              <span className="text-xs text-slate-400 leading-tight">BSI IT-Grundschutz</span>
            </div>
          </Link>
        </div>

        {/* Verbund Selector - mit mehr Abstand */}
        <div className="border-b border-slate-700/50 flex flex-col px-6 py-4 flex-shrink-0">
          <div className="text-xs text-slate-400 mb-3">Verbund</div>
          <div className="flex items-center gap-2 text-white">
            <Building2 className="h-4 w-4 text-slate-400 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <VerbundSelector variant="sidebar" />
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navigation.map((item) => {
            const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={handleLinkClick}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors relative',
                  isActive
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-300 hover:bg-slate-800/50 hover:text-white'
                )}
              >
                <item.icon 
                  className={cn(
                    'h-5 w-5 flex-shrink-0',
                    isActive ? 'text-orange-500' : 'text-slate-400'
                  )} 
                />
                <span className="flex-1">{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
}


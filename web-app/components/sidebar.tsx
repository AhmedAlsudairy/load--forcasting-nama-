"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { useState } from 'react';
import {
  LayoutDashboard, LineChart, BarChart3, Brain, Upload, Activity, Zap, Menu, X, LogOut, User, ChevronRight, FileText
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/predictions', label: 'Predictions', icon: LineChart },
  { href: '/dashboard/comparison', label: 'Model Comparison', icon: BarChart3 },
  { href: '/dashboard/historical', label: 'Historical Data', icon: Activity },
  { href: '/dashboard/features', label: 'Feature Analysis', icon: Brain },
  { href: '/dashboard/forecast', label: 'New Forecast', icon: Zap },
  { href: '/dashboard/upload', label: 'Upload Data', icon: Upload },
  { href: '/dashboard/research', label: 'Research Paper', icon: FileText },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession() || {};
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed top-4 left-4 z-50 lg:hidden p-2 rounded-lg bg-card border border-border"
        aria-label="Open menu"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-0 left-0 h-screen z-50 flex flex-col border-r border-border bg-card transition-all duration-300',
          collapsed ? 'w-[68px]' : 'w-64',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Header */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-border">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
            <Zap className="w-4 h-4 text-primary-foreground" />
          </div>
          {!collapsed && (
            <div className="overflow-hidden">
              <h2 className="font-display font-bold text-sm tracking-tight truncate">Load Forecast</h2>
              <p className="text-[10px] text-muted-foreground truncate">Al Humbar 11kV</p>
            </div>
          )}
          <button
            onClick={() => { setMobileOpen(false); setCollapsed(!collapsed); }}
            className="ml-auto p-1 rounded hover:bg-accent lg:block hidden"
          >
            <ChevronRight className={cn('w-4 h-4 transition-transform', collapsed ? '' : 'rotate-180')} />
          </button>
          <button onClick={() => setMobileOpen(false)} className="ml-auto p-1 rounded hover:bg-accent lg:hidden">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
          {navItems?.map((item: any) => {
            const Icon = item?.icon;
            const isActive = pathname === item?.href || (item?.href !== '/dashboard' && pathname?.startsWith?.(item?.href ?? ''));
            return (
              <Link
                key={item?.href}
                href={item?.href ?? '#'}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                  isActive
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                )}
              >
                {Icon && <Icon className="w-4 h-4 flex-shrink-0" />}
                {!collapsed && <span className="truncate">{item?.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* User */}
        <div className="border-t border-border p-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
              <User className="w-4 h-4 text-primary" />
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate">{session?.user?.name ?? 'User'}</p>
                <p className="text-[10px] text-muted-foreground truncate">{session?.user?.email ?? ''}</p>
              </div>
            )}
            <button
              onClick={() => signOut?.({ callbackUrl: '/login' })}
              className="p-1.5 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
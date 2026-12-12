'use client';

import { Button } from '@sv-os/ui';
import { LogOut, PanelLeft, PanelLeftClose } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { NAV_ICONS } from './nav-icons';

import { Logo, LogoMark } from '@/components/brand/logo';
import { useIsMobile } from '@/hooks/use-media-query';
import { cn } from '@/lib/cn';
import { NAV_ITEMS, SYSTEM_NAV_ITEMS } from '@/lib/constants';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/providers/toast-provider';
import { useUIStore } from '@/stores/ui-store';

interface NavItem {
  label: string;
  href: string;
  icon: string;
}

function NavLink({
  item,
  active,
  expanded,
  muted = false,
}: {
  item: NavItem;
  active: boolean;
  expanded: boolean;
  muted?: boolean;
}) {
  const Icon = NAV_ICONS[item.icon];
  return (
    <Link
      href={item.href}
      title={expanded ? undefined : item.label}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'focus-visible:ring-primary-500 group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2',
        !expanded && 'justify-center px-0',
        active
          ? 'bg-primary-600/10 text-primary-700 dark:bg-primary-400/15 dark:text-primary-200'
          : muted
            ? 'text-neutral-500 hover:bg-neutral-200/60 hover:text-neutral-800 dark:text-neutral-500 dark:hover:bg-neutral-800/60 dark:hover:text-neutral-200'
            : 'text-neutral-600 hover:bg-neutral-200/60 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800/60 dark:hover:text-neutral-100',
      )}
    >
      {/* The one accent mark: where you are */}
      {active && (
        <span
          aria-hidden="true"
          className="bg-accent-500 absolute -left-2 top-1/2 h-5 w-1 -translate-y-1/2 rounded-full"
        />
      )}
      {Icon ? (
        <Icon
          className={cn(
            'h-[18px] w-[18px] shrink-0',
            active && 'text-primary-600 dark:text-primary-300',
          )}
          aria-hidden="true"
        />
      ) : (
        <span className="h-[18px] w-[18px] shrink-0 rounded bg-neutral-300 dark:bg-neutral-700" />
      )}
      {expanded && <span className="truncate">{item.label}</span>}
    </Link>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { sidebarOpen, toggleSidebar, setSidebarOpen } = useUIStore();
  const isMobile = useIsMobile();
  const { user, logout } = useAuth();
  const { addToast } = useToast();

  // On phones the sidebar is a drawer: start closed, and close again after navigating.
  useEffect(() => {
    if (isMobile) setSidebarOpen(false);
  }, [isMobile, pathname, setSidebarOpen]);

  const visible = isMobile ? true : sidebarOpen;
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  const initial = (user?.display_name || user?.username || user?.email || 'U')
    .trim()
    .charAt(0)
    .toUpperCase();
  const name = user?.display_name || user?.username || 'Learner';

  const handleLogout = () => {
    logout();
    addToast('Signed out. See you soon.', 'success');
    router.push('/login');
  };

  return (
    <>
      {isMobile && sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-neutral-950/60 backdrop-blur-sm"
          onClick={toggleSidebar}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          'fixed left-0 top-0 z-50 flex h-full flex-col border-r border-neutral-200 bg-neutral-50 transition-all duration-300 dark:border-neutral-800 dark:bg-neutral-950',
          visible ? 'w-[260px]' : 'w-0 overflow-hidden lg:w-[68px]',
          isMobile && (sidebarOpen ? 'w-[260px] translate-x-0' : 'w-[260px] -translate-x-full'),
        )}
        aria-label="Main navigation"
      >
        {/* Brand */}
        <div className="flex h-14 items-center justify-between border-b border-neutral-200 px-4 dark:border-neutral-800">
          {visible ? (
            <Logo href="/dashboard" size={30} />
          ) : (
            <Link href="/dashboard" aria-label="SV-OS dashboard" className="mx-auto">
              <LogoMark size={30} />
            </Link>
          )}
          {visible && (
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleSidebar}
              aria-label="Collapse sidebar"
              className="h-8 w-8"
            >
              <PanelLeftClose className="h-4 w-4" />
            </Button>
          )}
        </div>

        {!visible && !isMobile && (
          <div className="flex justify-center py-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleSidebar}
              aria-label="Expand sidebar"
              className="h-8 w-8"
            >
              <PanelLeft className="h-4 w-4" />
            </Button>
          </div>
        )}

        {/* Navigation */}
        <nav className="scrollbar-thin flex-1 overflow-y-auto px-3 py-3">
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <NavLink item={item} active={isActive(item.href)} expanded={visible} />
              </li>
            ))}
          </ul>

          <div className="my-3 border-t border-neutral-200 dark:border-neutral-800" />
          {visible && (
            <p className="mb-1 px-3 text-xs font-medium text-neutral-500 dark:text-neutral-500">
              System
            </p>
          )}
          <ul className="space-y-1">
            {SYSTEM_NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <NavLink item={item} active={isActive(item.href)} expanded={visible} muted />
              </li>
            ))}
          </ul>
        </nav>

        {/* Account */}
        <div className="border-t border-neutral-200 p-3 dark:border-neutral-800">
          <div className={cn('flex items-center gap-3', !visible && 'justify-center')}>
            <Link
              href="/settings/profile"
              aria-label="Profile settings"
              title={visible ? undefined : name}
              className="bg-primary-600 focus-visible:ring-primary-500 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2"
            >
              {initial}
            </Link>
            {visible && (
              <>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-neutral-900 dark:text-neutral-100">
                    {name}
                  </p>
                  {user?.email && (
                    <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">
                      {user.email}
                    </p>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleLogout}
                  aria-label="Sign out"
                  title="Sign out"
                  className="h-8 w-8"
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}

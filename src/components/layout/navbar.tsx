'use client';

import { useTranslations } from 'next-intl';
import { usePathname, Link } from '@/i18n/navigation';
import { mainNavItems } from '@/config/navigation';
import { cn } from '@/lib/utils';
import { LocaleSwitcher } from './locale-switcher';
import { UserMenu } from './user-menu';
import { NotificationBell } from '@/components/notifications/bell';

export function Navbar() {
  const t = useTranslations('common');
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl font-bold text-primary">
            {t('appName')}
          </span>
        </Link>

        <nav className="flex items-center gap-1">
          {mainNavItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== '/' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center justify-center rounded-md p-2 transition-colors',
                  'hover:bg-accent hover:text-accent-foreground',
                  isActive &&
                    'border-b-2 border-primary text-primary'
                )}
              >
                <item.icon className="h-5 w-5" />
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <NotificationBell />
          <LocaleSwitcher />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}

'use client';

import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUnreadCount } from '@/lib/hooks/use-notifications';
import { useAuth } from '@/lib/hooks/use-auth';

export function NotificationBell() {
  const { user } = useAuth();
  const { data: unreadCount } = useUnreadCount();

  if (!user) return null;

  return (
    <Button variant="ghost" size="icon" className="relative">
      <Bell className="h-5 w-5" />
      {unreadCount && unreadCount > 0 ? (
        <span className="absolute -top-1 -end-1 h-5 w-5 rounded-full bg-destructive text-destructive-foreground text-xs flex items-center justify-center">
          {unreadCount > 9 ? '9+' : unreadCount}
        </span>
      ) : null}
    </Button>
  );
}

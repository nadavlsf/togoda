'use client';

import { useTranslations } from 'next-intl';
import { useNotifications, useMarkAllRead } from '@/lib/hooks/use-notifications';
import { useRealtime } from '@/lib/hooks/use-realtime';
import { useAuth } from '@/lib/hooks/use-auth';
import { useQueryClient } from '@tanstack/react-query';
import { where } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { EmptyState } from '@/components/shared/empty-state';
import {
  Bell,
  Gavel,
  CheckCircle,
  XCircle,
  Users,
  MessageCircle,
  CheckCheck,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatRelativeTime } from '@/lib/utils';
import { useDirection } from '@/lib/hooks/use-direction';
import type { Notification } from '@/lib/types';

const iconMap: Record<string, React.ElementType> = {
  new_bid: Gavel,
  bid_accepted: CheckCircle,
  bid_rejected: XCircle,
  group_invite: Users,
  group_bid_submitted: Gavel,
  new_message: MessageCircle,
  contribution_confirmed: CheckCircle,
  property_update: Bell,
};

export function NotificationList() {
  const t = useTranslations('notifications');
  const { user } = useAuth();
  const { locale } = useDirection();
  const { data: notifications, isLoading } = useNotifications();
  const markAllRead = useMarkAllRead();
  const queryClient = useQueryClient();

  useRealtime({
    collectionPath: 'notifications',
    constraints: user ? [where('user_id', '==', user.uid)] : [],
    enabled: !!user,
    onChange: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  if (isLoading) return <LoadingSpinner />;

  const unreadCount = notifications?.filter((n) => !n.is_read).length || 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('title')}</h1>
        {unreadCount > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => markAllRead.mutate()}
            disabled={markAllRead.isPending}
          >
            <CheckCheck className="h-4 w-4 me-2" />
            {t('markAllRead')}
          </Button>
        )}
      </div>

      {!notifications || notifications.length === 0 ? (
        <EmptyState icon={Bell} title={t('noNotifications')} />
      ) : (
        <ScrollArea className="h-[calc(100vh-200px)]">
          <div className="space-y-2">
            {notifications.map((notification) => {
              const Icon = iconMap[notification.type] || Bell;
              return (
                <Card
                  key={notification.id}
                  className={cn(!notification.is_read && 'border-primary/30 bg-primary/5')}
                >
                  <CardContent className="flex items-start gap-3 p-4">
                    <div className={cn(
                      'p-2 rounded-full shrink-0',
                      !notification.is_read ? 'bg-primary/10' : 'bg-muted'
                    )}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={cn('text-sm', !notification.is_read && 'font-semibold')}>
                        {notification.title}
                      </p>
                      {notification.body && (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {notification.body}
                        </p>
                      )}
                      <p className="text-[10px] text-muted-foreground mt-1">
                        {formatRelativeTime(notification.created_at, locale === 'he' ? 'he-IL' : 'en-IL')}
                      </p>
                    </div>
                    {!notification.is_read && (
                      <div className="h-2 w-2 rounded-full bg-primary shrink-0 mt-2" />
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </ScrollArea>
      )}
    </div>
  );
}

'use client';

import { useTranslations } from 'next-intl';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Users, User } from 'lucide-react';
import { formatCurrency, formatRelativeTime, getInitials } from '@/lib/utils';
import type { Bid } from '@/lib/types';
import { useDirection } from '@/lib/hooks/use-direction';

interface BidCardProps {
  bid: Bid;
}

export function BidCard({ bid }: BidCardProps) {
  const t = useTranslations('bid');
  const { locale } = useDirection();

  const statusVariants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    pending: 'secondary',
    accepted: 'default',
    rejected: 'destructive',
    withdrawn: 'outline',
    expired: 'outline',
  };

  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-4">
        <Avatar className="h-10 w-10">
          <AvatarImage src={bid.bidder_avatar || undefined} />
          <AvatarFallback>
            {bid.bid_type === 'group' ? (
              <Users className="h-4 w-4" />
            ) : (
              getInitials(bid.bidder_name)
            )}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-sm font-medium truncate">
              {bid.bid_type === 'group'
                ? t('groupBid')
                : bid.bidder_name || t('individualBid')}
            </p>
            <Badge variant={statusVariants[bid.status]}>
              {t(bid.status)}
            </Badge>
          </div>
          <p className="text-lg font-bold text-primary">
            {formatCurrency(Number(bid.amount), bid.currency, locale === 'he' ? 'he-IL' : 'en-IL')}
          </p>
          {bid.message && (
            <p className="text-xs text-muted-foreground truncate">{bid.message}</p>
          )}
        </div>
        <div className="text-xs text-muted-foreground shrink-0">
          <div className="flex items-center gap-1">
            {bid.bid_type === 'group' ? (
              <Users className="h-3 w-3" />
            ) : (
              <User className="h-3 w-3" />
            )}
            {bid.bid_type === 'group' ? t('groupBid') : t('individualBid')}
          </div>
          <p>{formatRelativeTime(bid.created_at, locale === 'he' ? 'he-IL' : 'en-IL')}</p>
        </div>
      </CardContent>
    </Card>
  );
}

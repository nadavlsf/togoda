'use client';

import { use } from 'react';
import { useTranslations } from 'next-intl';
import { useBids, useRespondToBid } from '@/lib/hooks/use-bids';
import { useProperty } from '@/lib/hooks/use-properties';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { EmptyState } from '@/components/shared/empty-state';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Gavel, Check, X } from 'lucide-react';
import { formatCurrency, formatDate, getInitials } from '@/lib/utils';

export default function ReceivedBidsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const t = useTranslations('bid');
  const { data: property } = useProperty(id);
  const { data: bids, isLoading } = useBids(id);
  const respondToBid = useRespondToBid();

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    accepted: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
    withdrawn: 'bg-gray-100 text-gray-800',
    expired: 'bg-gray-100 text-gray-800',
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t('receivedBids')}</h1>
      {property && (
        <p className="text-muted-foreground">{property.title}</p>
      )}

      {!bids || bids.length === 0 ? (
        <EmptyState icon={Gavel} title={t('noBids')} />
      ) : (
        <div className="space-y-4">
          {bids.map((bid) => (
            <Card key={bid.id}>
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-4">
                  <Avatar>
                    <AvatarImage src={bid.bidder_avatar || undefined} />
                    <AvatarFallback>
                      {getInitials(bid.bidder_name || null)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">
                      {bid.bidder_name || 'Group Bid'}
                    </p>
                    <p className="text-lg font-bold text-primary">
                      {formatCurrency(Number(bid.amount), bid.currency)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(bid.created_at)}
                    </p>
                    {bid.message && (
                      <p className="text-sm text-muted-foreground mt-1">{bid.message}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={statusColors[bid.status] || ''}>
                    {t(bid.status)}
                  </Badge>
                  {bid.status === 'pending' && (
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        onClick={() =>
                          respondToBid.mutate({
                            bid_id: bid.id,
                            status: 'accepted',
                          })
                        }
                        disabled={respondToBid.isPending}
                      >
                        <Check className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() =>
                          respondToBid.mutate({
                            bid_id: bid.id,
                            status: 'rejected',
                          })
                        }
                        disabled={respondToBid.isPending}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

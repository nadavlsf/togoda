'use client';

import { useTranslations } from 'next-intl';
import { useBids } from '@/lib/hooks/use-bids';
import { useRealtime } from '@/lib/hooks/use-realtime';
import { useQueryClient } from '@tanstack/react-query';
import { where } from 'firebase/firestore';
import { BidCard } from './bid-card';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { EmptyState } from '@/components/shared/empty-state';
import { Gavel } from 'lucide-react';

interface BidHistoryProps {
  propertyId: string;
}

export function BidHistory({ propertyId }: BidHistoryProps) {
  const t = useTranslations('bid');
  const { data: bids, isLoading } = useBids(propertyId);
  const queryClient = useQueryClient();

  useRealtime({
    collectionPath: 'bids',
    constraints: [where('property_id', '==', propertyId)],
    onChange: () => {
      queryClient.invalidateQueries({ queryKey: ['bids', propertyId] });
    },
  });

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">{t('bidHistory')}</h2>
        {bids && bids.length > 0 && (
          <span className="text-sm text-muted-foreground">
            {bids.length} {bids.length === 1 ? 'bid' : 'bids'}
          </span>
        )}
      </div>
      {!bids || bids.length === 0 ? (
        <EmptyState icon={Gavel} title={t('noBids')} />
      ) : (
        <div className="space-y-3">
          {bids.map((bid) => (
            <BidCard key={bid.id} bid={bid} />
          ))}
        </div>
      )}
    </div>
  );
}

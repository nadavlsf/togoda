'use client';

import { use } from 'react';
import { useTranslations } from 'next-intl';
import { useProperty } from '@/lib/hooks/use-properties';
import { BidForm } from '@/components/bid/bid-form';
import { BidHistory } from '@/components/bid/bid-history';
import { LiveBidIndicator } from '@/components/bid/live-bid-indicator';
import { LoadingSpinner } from '@/components/shared/loading-spinner';

export default function PlaceBidPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const t = useTranslations('property');
  const { data: property, isLoading } = useProperty(id);

  if (isLoading) return <LoadingSpinner />;
  if (!property) return <div className="text-center py-12">{t('noProperties')}</div>;

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{property.title}</h1>
        <LiveBidIndicator propertyId={id} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <BidForm
          propertyId={id}
          minimumBid={property.minimum_bid ? Number(property.minimum_bid) : undefined}
          askingPrice={Number(property.asking_price)}
          currency={property.currency}
        />
        <BidHistory propertyId={id} />
      </div>
    </div>
  );
}

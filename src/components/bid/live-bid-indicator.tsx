'use client';

import { useState } from 'react';
import { useRealtime } from '@/lib/hooks/use-realtime';
import { useTranslations } from 'next-intl';
import { where } from 'firebase/firestore';
import { Badge } from '@/components/ui/badge';
import { Radio } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

interface LiveBidIndicatorProps {
  propertyId: string;
}

export function LiveBidIndicator({ propertyId }: LiveBidIndicatorProps) {
  const t = useTranslations('bid');
  const [latestBid, setLatestBid] = useState<{ amount: number; currency: string } | null>(null);

  useRealtime({
    collectionPath: 'bids',
    constraints: [where('property_id', '==', propertyId)],
    onAdd: (data) => {
      const bid = data as { amount: number; currency: string };
      setLatestBid({ amount: Number(bid.amount), currency: bid.currency });
      setTimeout(() => setLatestBid(null), 5000);
    },
  });

  if (!latestBid) return null;

  return (
    <Badge variant="destructive" className="animate-pulse gap-1">
      <Radio className="h-3 w-3" />
      {t('liveBids')}: {formatCurrency(latestBid.amount, latestBid.currency)}
    </Badge>
  );
}

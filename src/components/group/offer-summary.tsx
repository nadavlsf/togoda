'use client';

import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/utils';
import { FileText, CheckCircle, XCircle, Clock } from 'lucide-react';
import type { GroupOffer } from '@/lib/types';

interface OfferSummaryProps {
  offers: GroupOffer[];
}

export function OfferSummary({ offers }: OfferSummaryProps) {
  const t = useTranslations('group');

  const statusIcons: Record<string, React.ReactNode> = {
    draft: <Clock className="h-4 w-4" />,
    pending_approval: <Clock className="h-4 w-4 text-yellow-500" />,
    submitted: <Clock className="h-4 w-4 text-blue-500" />,
    accepted: <CheckCircle className="h-4 w-4 text-green-500" />,
    rejected: <XCircle className="h-4 w-4 text-red-500" />,
  };

  if (!offers || offers.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <FileText className="h-5 w-5" />
          {t('offerSummary')}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {offers.map((offer) => (
          <div key={offer.id} className="flex items-center justify-between p-3 rounded-md bg-muted/50">
            <div>
              <p className="font-medium">{formatCurrency(Number(offer.total_amount))}</p>
              <p className="text-xs text-muted-foreground">
                {new Date(offer.created_at).toLocaleDateString()}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {statusIcons[offer.status]}
              <Badge variant="outline">{offer.status.replace('_', ' ')}</Badge>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

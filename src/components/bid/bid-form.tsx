'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { bidSchema, type BidInput } from '@/lib/validators/bid';
import { usePlaceBid } from '@/lib/hooks/use-bids';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CurrencyInput } from '@/components/shared/currency-input';
import { Loader2, Gavel } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { useDirection } from '@/lib/hooks/use-direction';

interface BidFormProps {
  propertyId: string;
  minimumBid?: number;
  askingPrice: number;
  currency?: string;
}

export function BidForm({ propertyId, minimumBid, askingPrice, currency = 'ILS' }: BidFormProps) {
  const t = useTranslations('bid');
  const { locale } = useDirection();
  const router = useRouter();
  const placeBid = usePlaceBid();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<BidInput>({
    resolver: zodResolver(bidSchema),
    defaultValues: {
      property_id: propertyId,
      currency,
    },
  });

  const onSubmit = async (data: BidInput) => {
    setError(null);
    try {
      await placeBid.mutateAsync(data);
      setSuccess(true);
      setTimeout(() => {
        router.push(`/${locale}/properties/${propertyId}`);
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  if (success) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4">
            <Gavel className="h-8 w-8 text-green-600" />
          </div>
          <h3 className="text-xl font-semibold mb-2">{t('bidPlaced')}</h3>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('placeBid')}</CardTitle>
      </CardHeader>
      <CardContent>
        {error && (
          <div className="mb-4 p-3 rounded-md bg-destructive/10 text-destructive text-sm">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label>{t('bidAmount')}</Label>
            <CurrencyInput
              value={watch('amount') || ''}
              onChange={(v) => setValue('amount', v || 0)}
              min={minimumBid || 0}
            />
            {errors.amount && (
              <p className="text-sm text-destructive">{errors.amount.message}</p>
            )}
            {minimumBid && (
              <p className="text-xs text-muted-foreground">
                Minimum: {formatCurrency(minimumBid, currency)}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label>{t('message')}</Label>
            <Textarea {...register('message')} rows={3} />
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin me-2" />
            ) : (
              <Gavel className="h-4 w-4 me-2" />
            )}
            {t('placeBid')}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

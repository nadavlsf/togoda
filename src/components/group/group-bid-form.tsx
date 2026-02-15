'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { collection, doc, addDoc, updateDoc, writeBatch } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CurrencyInput } from '@/components/shared/currency-input';
import { Loader2, Gavel } from 'lucide-react';
import { useAuth } from '@/lib/hooks/use-auth';
import { useDirection } from '@/lib/hooks/use-direction';

interface GroupBidFormProps {
  groupId: string;
  propertyId: string;
  targetAmount?: number;
}

export function GroupBidForm({ groupId, propertyId, targetAmount }: GroupBidFormProps) {
  const t = useTranslations('bid');
  const tGroup = useTranslations('group');
  const { user } = useAuth();
  const { locale } = useDirection();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [amount, setAmount] = useState<number | undefined>(targetAmount || undefined);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!user || !amount) return;
    setLoading(true);
    setError(null);

    try {
      const now = new Date().toISOString();

      // Create the bid
      const bidRef = await addDoc(collection(db, 'bids'), {
        property_id: propertyId,
        group_id: groupId,
        bidder_id: null,
        bid_type: 'group',
        amount,
        currency: 'ILS',
        message: message || null,
        status: 'pending',
        response_message: null,
        expires_at: null,
        bidder_name: null,
        bidder_avatar: null,
        property_title: null,
        created_at: now,
        updated_at: now,
      });

      // Use batch for atomic group offer + status update
      const batch = writeBatch(db);

      // Create the group offer
      const offerRef = doc(collection(db, 'group_offers'));
      batch.set(offerRef, {
        group_id: groupId,
        property_id: propertyId,
        bid_id: bidRef.id,
        total_amount: amount,
        status: 'submitted',
        submitted_by: user.uid,
        created_at: now,
        updated_at: now,
      });

      // Update group status
      batch.update(doc(db, 'investment_groups', groupId), {
        status: 'bidding',
        updated_at: now,
      });

      await batch.commit();

      queryClient.invalidateQueries({ queryKey: ['group', groupId] });
      queryClient.invalidateQueries({ queryKey: ['bids', propertyId] });
      setLoading(false);
      router.push(`/${locale}/groups/${groupId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Gavel className="h-5 w-5" />
          {tGroup('groupBid')}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm">
            {error}
          </div>
        )}
        <div className="space-y-2">
          <Label>{t('bidAmount')}</Label>
          <CurrencyInput value={amount || ''} onChange={setAmount} />
        </div>
        <div className="space-y-2">
          <Label>{t('message')}</Label>
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={3}
          />
        </div>
        <Button onClick={handleSubmit} disabled={loading || !amount} className="w-full">
          {loading && <Loader2 className="h-4 w-4 animate-spin me-2" />}
          {tGroup('submitOffer')}
        </Button>
      </CardContent>
    </Card>
  );
}

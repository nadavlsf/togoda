'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { useAuth } from '@/lib/hooks/use-auth';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CurrencyInput } from '@/components/shared/currency-input';
import { Loader2, Wallet } from 'lucide-react';

interface ContributionFormProps {
  groupId: string;
  currentAmount?: number;
}

export function ContributionForm({ groupId, currentAmount = 0 }: ContributionFormProps) {
  const t = useTranslations('group');
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [amount, setAmount] = useState<number | undefined>(currentAmount || undefined);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!user || !amount) return;
    setLoading(true);

    await updateDoc(
      doc(db, 'investment_groups', groupId, 'members', user.uid),
      {
        contribution_amount: amount,
        updated_at: new Date().toISOString(),
      }
    );

    queryClient.invalidateQueries({ queryKey: ['group', groupId] });
    setLoading(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Wallet className="h-5 w-5" />
          {t('contribution')}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>{t('contributionAmount')}</Label>
          <CurrencyInput value={amount || ''} onChange={setAmount} />
        </div>
        <Button onClick={handleSubmit} disabled={loading || !amount} className="w-full">
          {loading && <Loader2 className="h-4 w-4 animate-spin me-2" />}
          {t('confirmContribution')}
        </Button>
      </CardContent>
    </Card>
  );
}

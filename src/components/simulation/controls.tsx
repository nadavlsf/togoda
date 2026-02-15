'use client';

import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { SlidersHorizontal } from 'lucide-react';

interface SimulationControlsProps {
  annualReturn: number;
  holdingPeriod: number;
  appreciationRate: number;
  onAnnualReturnChange: (v: number) => void;
  onHoldingPeriodChange: (v: number) => void;
  onAppreciationRateChange: (v: number) => void;
}

export function SimulationControls({
  annualReturn,
  holdingPeriod,
  appreciationRate,
  onAnnualReturnChange,
  onHoldingPeriodChange,
  onAppreciationRateChange,
}: SimulationControlsProps) {
  const t = useTranslations('simulation');

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <SlidersHorizontal className="h-5 w-5" />
          {t('parameters')}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>{t('annualReturn')}</Label>
          <Input
            type="number"
            step="0.5"
            min={0}
            max={30}
            value={annualReturn}
            onChange={(e) => onAnnualReturnChange(Number(e.target.value))}
          />
        </div>
        <div className="space-y-2">
          <Label>{t('holdingPeriod')}</Label>
          <Input
            type="number"
            min={1}
            max={30}
            value={holdingPeriod}
            onChange={(e) => onHoldingPeriodChange(Number(e.target.value))}
          />
        </div>
        <div className="space-y-2">
          <Label>{t('appreciationRate')}</Label>
          <Input
            type="number"
            step="0.5"
            min={0}
            max={20}
            value={appreciationRate}
            onChange={(e) => onAppreciationRateChange(Number(e.target.value))}
          />
        </div>
      </CardContent>
    </Card>
  );
}

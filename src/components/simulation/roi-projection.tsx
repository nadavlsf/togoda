'use client';

import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { formatCurrency } from '@/lib/utils';

interface ROIProjectionProps {
  totalInvestment: number;
  annualReturn: number;
  holdingPeriod: number;
  appreciationRate: number;
}

export function ROIProjection({
  totalInvestment,
  annualReturn,
  holdingPeriod,
  appreciationRate,
}: ROIProjectionProps) {
  const t = useTranslations('simulation');

  const scenarios = {
    conservative: { returnMultiplier: 0.7, appreciationMultiplier: 0.5 },
    moderate: { returnMultiplier: 1.0, appreciationMultiplier: 1.0 },
    optimistic: { returnMultiplier: 1.3, appreciationMultiplier: 1.5 },
  };

  const data = Array.from({ length: holdingPeriod + 1 }, (_, year) => {
    const row: Record<string, number | string> = { year: `${t('year')} ${year}` };

    Object.entries(scenarios).forEach(([key, { returnMultiplier, appreciationMultiplier }]) => {
      const effectiveReturn = (annualReturn / 100) * returnMultiplier;
      const effectiveAppreciation = (appreciationRate / 100) * appreciationMultiplier;
      const rentalIncome = totalInvestment * effectiveReturn * year;
      const appreciation = totalInvestment * Math.pow(1 + effectiveAppreciation, year) - totalInvestment;
      row[key] = Math.round(totalInvestment + rentalIncome + appreciation);
    });

    return row;
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('roiProjection')}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" fontSize={12} />
              <YAxis tickFormatter={(v) => formatCurrency(v)} fontSize={12} />
              <Tooltip formatter={(value) => formatCurrency(Number(value))} />
              <Legend />
              <Line
                type="monotone"
                dataKey="optimistic"
                name={t('optimistic')}
                stroke="#22c55e"
                strokeWidth={2}
              />
              <Line
                type="monotone"
                dataKey="moderate"
                name={t('moderate')}
                stroke="hsl(var(--primary))"
                strokeWidth={2}
              />
              <Line
                type="monotone"
                dataKey="conservative"
                name={t('conservative')}
                stroke="#ef4444"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

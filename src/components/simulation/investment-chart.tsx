'use client';

import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { formatCurrency } from '@/lib/utils';
import type { GroupMember, Profile } from '@/lib/types';

interface InvestmentChartProps {
  members: (GroupMember & { profile: Profile })[];
}

export function InvestmentChart({ members }: InvestmentChartProps) {
  const t = useTranslations('simulation');

  const data = members.map((member) => ({
    name: member.profile?.display_name || member.profile?.full_name || 'Member',
    amount: Number(member.contribution_amount) || 0,
    percentage: Number(member.contribution_percentage) || 0,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('investmentBreakdown')}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" fontSize={12} />
              <YAxis
                tickFormatter={(v) => formatCurrency(v)}
                fontSize={12}
              />
              <Tooltip
                formatter={(value) => formatCurrency(Number(value))}
                labelStyle={{ fontWeight: 'bold' }}
              />
              <Legend />
              <Bar
                dataKey="amount"
                fill="hsl(var(--primary))"
                name={t('totalInvestment')}
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

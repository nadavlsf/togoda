'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useGroups } from '@/lib/hooks/use-groups';
import { ROIProjection } from '@/components/simulation/roi-projection';
import { SimulationControls } from '@/components/simulation/controls';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { BarChart3, Users } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

export default function SimulationDashboardPage() {
  const t = useTranslations('simulation');
  const tGroup = useTranslations('group');
  const { data: groups, isLoading } = useGroups();

  const [annualReturn, setAnnualReturn] = useState(5);
  const [holdingPeriod, setHoldingPeriod] = useState(10);
  const [appreciationRate, setAppreciationRate] = useState(3);

  if (isLoading) return <LoadingSpinner />;

  const totalInvestment = groups?.reduce((total, group) => {
    const groupTotal = group.group_members?.reduce(
      (sum, m) => sum + Number(m.contribution_amount || 0),
      0
    ) || 0;
    return total + groupTotal;
  }, 0) || 100000;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t('title')}</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">{t('totalInvestment')}</p>
            <p className="text-2xl font-bold">{formatCurrency(totalInvestment)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">{t('projectedValue')}</p>
            <p className="text-2xl font-bold text-green-600">
              {formatCurrency(
                Math.round(totalInvestment * Math.pow(1 + appreciationRate / 100, holdingPeriod) + totalInvestment * (annualReturn / 100) * holdingPeriod)
              )}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">{tGroup('investmentGroups')}</p>
            <p className="text-2xl font-bold">{groups?.length || 0}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ROIProjection
            totalInvestment={totalInvestment}
            annualReturn={annualReturn}
            holdingPeriod={holdingPeriod}
            appreciationRate={appreciationRate}
          />
        </div>
        <SimulationControls
          annualReturn={annualReturn}
          holdingPeriod={holdingPeriod}
          appreciationRate={appreciationRate}
          onAnnualReturnChange={setAnnualReturn}
          onHoldingPeriodChange={setHoldingPeriod}
          onAppreciationRateChange={setAppreciationRate}
        />
      </div>

      {groups && groups.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">{tGroup('investmentGroups')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {groups.map((group) => (
              <Link key={group.id} href={`/groups/${group.id}/simulation`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="flex items-center justify-between p-4">
                    <div>
                      <p className="font-medium">{group.name}</p>
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {group.group_members?.length || 0} {tGroup('members')}
                      </p>
                    </div>
                    <BarChart3 className="h-5 w-5 text-muted-foreground" />
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

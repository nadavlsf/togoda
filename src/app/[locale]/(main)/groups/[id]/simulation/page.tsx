'use client';

import { use, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useGroup } from '@/lib/hooks/use-groups';
import { InvestmentChart } from '@/components/simulation/investment-chart';
import { InvestmentBreakdown } from '@/components/simulation/investment-breakdown';
import { ROIProjection } from '@/components/simulation/roi-projection';
import { SimulationControls } from '@/components/simulation/controls';
import { ContactOwnerButton } from '@/components/simulation/contact-owner-button';
import { LoadingSpinner } from '@/components/shared/loading-spinner';

export default function GroupSimulationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const t = useTranslations('simulation');
  const { data: group, isLoading } = useGroup(id);

  const [annualReturn, setAnnualReturn] = useState(5);
  const [holdingPeriod, setHoldingPeriod] = useState(10);
  const [appreciationRate, setAppreciationRate] = useState(3);

  if (isLoading) return <LoadingSpinner />;
  if (!group) return <div className="text-center py-12">Group not found</div>;

  const totalInvestment = group.group_members?.reduce(
    (sum, m) => sum + Number(m.contribution_amount || 0),
    0
  ) || 0;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t('title')}: {group.name}</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <InvestmentChart members={group.group_members || []} />
          <ROIProjection
            totalInvestment={totalInvestment}
            annualReturn={annualReturn}
            holdingPeriod={holdingPeriod}
            appreciationRate={appreciationRate}
          />
        </div>
        <div className="space-y-6">
          <SimulationControls
            annualReturn={annualReturn}
            holdingPeriod={holdingPeriod}
            appreciationRate={appreciationRate}
            onAnnualReturnChange={setAnnualReturn}
            onHoldingPeriodChange={setHoldingPeriod}
            onAppreciationRateChange={setAppreciationRate}
          />
          <InvestmentBreakdown
            members={group.group_members || []}
            totalTarget={group.target_amount ? Number(group.target_amount) : undefined}
          />
          {group.target_property_id && (
            <ContactOwnerButton
              propertyId={group.target_property_id}
              ownerId={group.created_by}
              groupId={id}
            />
          )}
        </div>
      </div>
    </div>
  );
}

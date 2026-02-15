'use client';

import { use } from 'react';
import { useTranslations } from 'next-intl';
import { useGroup } from '@/lib/hooks/use-groups';
import { GroupBidForm } from '@/components/group/group-bid-form';
import { LoadingSpinner } from '@/components/shared/loading-spinner';

export default function GroupBidPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const t = useTranslations('group');
  const { data: group, isLoading } = useGroup(id);

  if (isLoading) return <LoadingSpinner />;
  if (!group || !group.target_property_id) {
    return <div className="text-center py-12">{t('noGroups')}</div>;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">{t('groupBid')}</h1>
      <p className="text-muted-foreground">{group.name}</p>
      <GroupBidForm
        groupId={id}
        propertyId={group.target_property_id}
        targetAmount={group.target_amount ? Number(group.target_amount) : undefined}
      />
    </div>
  );
}

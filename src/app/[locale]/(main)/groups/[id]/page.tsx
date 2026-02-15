'use client';

import { use } from 'react';
import { useTranslations } from 'next-intl';
import { useGroup } from '@/lib/hooks/use-groups';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MemberList } from '@/components/group/member-list';
import { ContributionForm } from '@/components/group/contribution-form';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { InviteMembersDialog } from '@/components/group/invite-members-dialog';
import { Gavel, BarChart3 } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { useAuth } from '@/lib/hooks/use-auth';

export default function GroupDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const t = useTranslations('group');
  const { user } = useAuth();
  const { data: group, isLoading } = useGroup(id);

  if (isLoading) return <LoadingSpinner />;
  if (!group) return <div className="text-center py-12">{t('noGroups')}</div>;

  const currentMember = group.group_members?.find((m) => m.user_id === user?.uid);
  const isAdmin = currentMember?.role === 'admin';
  const totalContributions = group.group_members?.reduce(
    (sum, m) => sum + Number(m.contribution_amount || 0),
    0
  ) || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold">{group.name}</h1>
          {group.description && (
            <p className="text-muted-foreground mt-1">{group.description}</p>
          )}
        </div>
        <Badge>{group.status}</Badge>
      </div>

      {group.target_amount && (
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>{t('totalRaised')}: {formatCurrency(totalContributions)}</span>
            <span>{t('targetAmount')}: {formatCurrency(Number(group.target_amount))}</span>
          </div>
          <div className="w-full bg-muted rounded-full h-3">
            <div
              className="bg-primary rounded-full h-3 transition-all"
              style={{
                width: `${Math.min((totalContributions / Number(group.target_amount)) * 100, 100)}%`,
              }}
            />
          </div>
        </div>
      )}

      <div className="flex gap-3 flex-wrap">
        {isAdmin && (group.status === 'forming' || group.status === 'active') && (
          <InviteMembersDialog groupId={id} members={group.group_members || []} />
        )}
        {group.target_property_id && isAdmin && (
          <Link href={`/groups/${id}/bid`}>
            <Button>
              <Gavel className="h-4 w-4 me-2" />
              {t('groupBid')}
            </Button>
          </Link>
        )}
        <Link href={`/groups/${id}/simulation`}>
          <Button variant="outline">
            <BarChart3 className="h-4 w-4 me-2" />
            Simulation
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <MemberList
          members={group.group_members || []}
          targetAmount={group.target_amount ? Number(group.target_amount) : undefined}
        />
        {currentMember && (
          <ContributionForm
            groupId={id}
            currentAmount={Number(currentMember.contribution_amount)}
          />
        )}
      </div>
    </div>
  );
}

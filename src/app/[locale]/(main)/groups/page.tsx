'use client';

import { useTranslations } from 'next-intl';
import { useGroups } from '@/lib/hooks/use-groups';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { GroupCard } from '@/components/group/group-card';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { EmptyState } from '@/components/shared/empty-state';
import { PendingInvites } from '@/components/group/pending-invites';
import { Plus, Users } from 'lucide-react';

export default function GroupsPage() {
  const t = useTranslations('group');
  const { data: groups, isLoading } = useGroups();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('investmentGroups')}</h1>
        <Link href="/groups/create">
          <Button>
            <Plus className="h-4 w-4 me-2" />
            {t('createGroup')}
          </Button>
        </Link>
      </div>

      <PendingInvites />

      {isLoading ? (
        <LoadingSpinner />
      ) : !groups || groups.length === 0 ? (
        <EmptyState
          icon={Users}
          title={t('noGroups')}
          description={t('createFirst')}
          action={
            <Link href="/groups/create">
              <Button>
                <Plus className="h-4 w-4 me-2" />
                {t('createGroup')}
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {groups.map((group) => (
            <GroupCard key={group.id} group={group} />
          ))}
        </div>
      )}
    </div>
  );
}

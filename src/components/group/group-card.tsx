'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Users, Target } from 'lucide-react';
import { formatCurrency, getInitials } from '@/lib/utils';
import type { GroupWithMembers } from '@/lib/types';

interface GroupCardProps {
  group: GroupWithMembers;
}

export function GroupCard({ group }: GroupCardProps) {
  const t = useTranslations('group');

  const statusColors: Record<string, string> = {
    forming: 'bg-yellow-100 text-yellow-800',
    active: 'bg-green-100 text-green-800',
    bidding: 'bg-blue-100 text-blue-800',
    completed: 'bg-purple-100 text-purple-800',
    dissolved: 'bg-gray-100 text-gray-800',
  };

  const statusLabels: Record<string, string> = {
    forming: t('forming'),
    active: t('active'),
    bidding: t('bidding'),
    completed: t('completed'),
    dissolved: t('dissolved'),
  };

  const totalContributions = group.group_members?.reduce(
    (sum, m) => sum + Number(m.contribution_amount || 0),
    0
  ) || 0;

  return (
    <Link href={`/groups/${group.id}`}>
      <Card className="hover:shadow-lg transition-shadow cursor-pointer">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <CardTitle className="text-lg">{group.name}</CardTitle>
            <Badge className={statusColors[group.status]}>
              {statusLabels[group.status]}
            </Badge>
          </div>
          {group.description && (
            <p className="text-sm text-muted-foreground line-clamp-2">
              {group.description}
            </p>
          )}
        </CardHeader>
        <CardContent className="space-y-3">
          {group.target_amount && (
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-1 text-muted-foreground">
                <Target className="h-4 w-4" />
                {t('targetAmount')}
              </span>
              <span className="font-semibold">
                {formatCurrency(Number(group.target_amount))}
              </span>
            </div>
          )}

          {group.target_amount && totalContributions > 0 && (
            <div className="w-full bg-muted rounded-full h-2">
              <div
                className="bg-primary rounded-full h-2 transition-all"
                style={{
                  width: `${Math.min((totalContributions / Number(group.target_amount)) * 100, 100)}%`,
                }}
              />
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="flex -space-x-2 rtl:space-x-reverse">
              {group.group_members?.slice(0, 5).map((member) => (
                <Avatar key={member.id} className="h-7 w-7 border-2 border-background">
                  <AvatarImage src={member.profile?.avatar_url || undefined} />
                  <AvatarFallback className="text-[10px]">
                    {getInitials(member.profile?.display_name || member.profile?.full_name)}
                  </AvatarFallback>
                </Avatar>
              ))}
              {(group.group_members?.length || 0) > 5 && (
                <div className="h-7 w-7 rounded-full bg-muted border-2 border-background flex items-center justify-center text-[10px]">
                  +{(group.group_members?.length || 0) - 5}
                </div>
              )}
            </div>
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Users className="h-3 w-3" />
              {group.group_members?.length || 0}/{group.max_members}
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

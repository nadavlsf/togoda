'use client';

import { useTranslations } from 'next-intl';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Crown } from 'lucide-react';
import { getInitials, formatCurrency } from '@/lib/utils';
import type { GroupMember, Profile } from '@/lib/types';

interface MemberListProps {
  members: (GroupMember & { profile: Profile })[];
  targetAmount?: number;
}

export function MemberList({ members, targetAmount }: MemberListProps) {
  const t = useTranslations('group');

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Users className="h-5 w-5" />
          {t('members')} ({members.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {members.map((member) => (
          <div key={member.id} className="flex items-center gap-3">
            <Avatar className="h-9 w-9">
              <AvatarImage src={member.profile?.avatar_url || undefined} />
              <AvatarFallback>
                {getInitials(member.profile?.display_name || member.profile?.full_name)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium truncate">
                  {member.profile?.display_name || member.profile?.full_name}
                </p>
                {member.role === 'admin' && (
                  <Crown className="h-3 w-3 text-yellow-500 shrink-0" />
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {formatCurrency(Number(member.contribution_amount))} ({member.contribution_percentage.toFixed(1)}%)
              </p>
            </div>
            <Badge variant={member.status === 'active' ? 'default' : 'secondary'}>
              {member.status === 'active' ? t('active') : member.status === 'invited' ? t('invited') : member.status}
            </Badge>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

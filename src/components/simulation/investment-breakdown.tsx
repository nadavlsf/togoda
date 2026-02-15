'use client';

import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { formatCurrency, getInitials } from '@/lib/utils';
import type { GroupMember, Profile } from '@/lib/types';

interface InvestmentBreakdownProps {
  members: (GroupMember & { profile: Profile })[];
  totalTarget?: number;
}

export function InvestmentBreakdown({ members, totalTarget }: InvestmentBreakdownProps) {
  const t = useTranslations('simulation');

  const totalInvested = members.reduce((sum, m) => sum + Number(m.contribution_amount || 0), 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('investmentBreakdown')}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-start pb-2 font-medium">Member</th>
                <th className="text-end pb-2 font-medium">{t('totalInvestment')}</th>
                <th className="text-end pb-2 font-medium">%</th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => (
                <tr key={member.id} className="border-b last:border-0">
                  <td className="py-3">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-7 w-7">
                        <AvatarImage src={member.profile?.avatar_url || undefined} />
                        <AvatarFallback className="text-[10px]">
                          {getInitials(member.profile?.display_name || member.profile?.full_name)}
                        </AvatarFallback>
                      </Avatar>
                      <span>{member.profile?.display_name || member.profile?.full_name}</span>
                    </div>
                  </td>
                  <td className="text-end font-medium">
                    {formatCurrency(Number(member.contribution_amount))}
                  </td>
                  <td className="text-end text-muted-foreground">
                    {Number(member.contribution_percentage).toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 font-semibold">
                <td className="pt-3">Total</td>
                <td className="text-end pt-3">{formatCurrency(totalInvested)}</td>
                <td className="text-end pt-3">100%</td>
              </tr>
              {totalTarget && (
                <tr className="text-muted-foreground">
                  <td className="pt-1">Target</td>
                  <td className="text-end pt-1">{formatCurrency(totalTarget)}</td>
                  <td className="text-end pt-1">
                    {((totalInvested / totalTarget) * 100).toFixed(1)}%
                  </td>
                </tr>
              )}
            </tfoot>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

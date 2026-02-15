'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { groupSchema, type GroupInput } from '@/lib/validators/group';
import { useCreateGroup } from '@/lib/hooks/use-groups';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CurrencyInput } from '@/components/shared/currency-input';
import { Loader2, Users } from 'lucide-react';
import { useDirection } from '@/lib/hooks/use-direction';

export function GroupCreateForm() {
  const t = useTranslations('group');
  const { locale } = useDirection();
  const router = useRouter();
  const createGroup = useCreateGroup();
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<GroupInput>({
    resolver: zodResolver(groupSchema),
    defaultValues: { max_members: 10 },
  });

  const onSubmit = async (data: GroupInput) => {
    setError(null);
    try {
      const group = await createGroup.mutateAsync(data);
      router.push(`/${locale}/groups/${group.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          {t('createGroup')}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {error && (
          <div className="mb-4 p-3 rounded-md bg-destructive/10 text-destructive text-sm">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label>{t('groupName')}</Label>
            <Input {...register('name')} />
            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>{t('description')}</Label>
            <Textarea {...register('description')} rows={3} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{t('targetAmount')}</Label>
              <CurrencyInput
                value={watch('target_amount') || ''}
                onChange={(v) => setValue('target_amount', v)}
              />
            </div>
            <div className="space-y-2">
              <Label>{t('maxMembers')}</Label>
              <Input
                type="number"
                min={2}
                max={50}
                {...register('max_members', { valueAsNumber: true })}
              />
              {errors.max_members && (
                <p className="text-sm text-destructive">{errors.max_members.message}</p>
              )}
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin me-2" />}
            {t('createGroup')}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

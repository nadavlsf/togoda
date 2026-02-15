'use client';

import { useTranslations } from 'next-intl';
import { GroupCreateForm } from '@/components/group/create-form';

export default function CreateGroupPage() {
  const t = useTranslations('group');

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t('createGroup')}</h1>
      <GroupCreateForm />
    </div>
  );
}

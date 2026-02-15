'use client';

import { use } from 'react';
import { useTranslations } from 'next-intl';
import { useProperty } from '@/lib/hooks/use-properties';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { PropertyEditForm } from '@/components/property/edit-form';

export default function EditPropertyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const t = useTranslations('property');
  const { data: property, isLoading } = useProperty(id);

  if (isLoading) return <LoadingSpinner />;
  if (!property) return <div className="text-center py-12">{t('noProperties')}</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t('editProperty')}</h1>
      <PropertyEditForm property={property} />
    </div>
  );
}

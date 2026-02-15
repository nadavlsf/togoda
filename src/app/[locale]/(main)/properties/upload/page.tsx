'use client';

import { useTranslations } from 'next-intl';
import { PropertyUploadForm } from '@/components/property/upload-form';

export default function UploadPropertyPage() {
  const t = useTranslations('property');

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t('uploadProperty')}</h1>
      <PropertyUploadForm />
    </div>
  );
}

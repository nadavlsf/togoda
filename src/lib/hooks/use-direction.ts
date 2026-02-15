'use client';

import { useLocale } from 'next-intl';

export function useDirection() {
  const locale = useLocale();
  const dir = locale === 'he' ? 'rtl' : 'ltr';
  const isRTL = dir === 'rtl';
  return { dir, isRTL, locale };
}

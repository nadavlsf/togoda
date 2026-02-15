import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { Providers } from '@/components/providers';
import { Toaster } from 'sonner';

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as 'he' | 'en')) {
    notFound();
  }

  const messages = await getMessages();
  const dir = locale === 'he' ? 'rtl' : 'ltr';
  const fontClass = locale === 'he' ? 'font-rubik' : 'font-inter';

  return (
    <div className={fontClass} dir={dir}>
      <NextIntlClientProvider messages={messages}>
        <Providers>
          {children}
          <Toaster position={dir === 'rtl' ? 'top-left' : 'top-right'} />
        </Providers>
      </NextIntlClientProvider>
    </div>
  );
}

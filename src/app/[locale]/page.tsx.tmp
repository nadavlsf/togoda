import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import HomePage from './home-page';

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const cookieStore = await cookies();
  const session = cookieStore.get('__session')?.value;

  if (session) {
    redirect(`/${locale}/properties`);
  }

  return <HomePage />;
}

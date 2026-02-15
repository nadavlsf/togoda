'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { Building2, Users, Gavel, BarChart3, ArrowLeft, ArrowRight } from 'lucide-react';
import { useDirection } from '@/lib/hooks/use-direction';

export default function HomePage() {
  const t = useTranslations('home');
  const { isRTL } = useDirection();
  const Arrow = isRTL ? ArrowLeft : ArrowRight;

  const steps = [
    { icon: Building2, title: t('step1Title'), desc: t('step1Desc') },
    { icon: Users, title: t('step2Title'), desc: t('step2Desc') },
    { icon: Gavel, title: t('step3Title'), desc: t('step3Desc') },
    { icon: BarChart3, title: t('step4Title'), desc: t('step4Desc') },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative py-20 md:py-32 bg-gradient-to-b from-primary/5 to-background">
        <div className="container text-center">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
            {t('hero')}
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            {t('heroSubtitle')}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/properties">
              <Button size="lg" className="gap-2">
                {t('browseProperties')}
                <Arrow className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/groups/create">
              <Button size="lg" variant="outline" className="gap-2">
                {t('createGroup')}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 md:py-24">
        <div className="container">
          <h2 className="text-3xl font-bold text-center mb-12">
            {t('howItWorks')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, i) => (
              <div
                key={i}
                className="text-center p-6 rounded-xl border bg-card hover:shadow-lg transition-shadow"
              >
                <div className="inline-flex items-center justify-center h-14 w-14 rounded-full bg-primary/10 mb-4">
                  <step.icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

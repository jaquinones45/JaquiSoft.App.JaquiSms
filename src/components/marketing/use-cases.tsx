import { CheckCircle2, ShieldAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Reveal } from '@/components/marketing/reveal';
import { SectionHeading } from '@/components/marketing/section-heading';

export function UseCases() {
  const { t } = useTranslation('home');
  const items = t('usecases.items', { returnObjects: true }) as string[];

  return (
    <section id="use-cases" className="scroll-mt-24 py-20 sm:py-24">
      <div className="container-page grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
        <Reveal>
          <SectionHeading
            eyebrow={t('usecases.eyebrow')}
            title={t('usecases.title')}
            subtitle={t('usecases.subtitle')}
            align="left"
          />
          <div className="mt-8 flex items-start gap-3 rounded-xl border border-border bg-surface p-4 text-sm leading-relaxed">
            <ShieldAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-warning" />
            <div>
              <p className="font-display font-semibold">{t('usecases.complianceTitle')}</p>
              <p className="mt-1 text-muted-foreground">{t('usecases.complianceText')}</p>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <ul className="grid gap-3 sm:grid-cols-2">
            {items.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 rounded-lg border border-border bg-surface px-4 py-3 text-sm font-medium shadow-soft"
              >
                <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-success-text" />
                {item}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

import { AlertTriangle, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Reveal } from '@/components/marketing/reveal';
import { SectionHeading } from '@/components/marketing/section-heading';

export function HowItWorks() {
  const { t } = useTranslation('home');
  const steps = t('how.steps', { returnObjects: true }) as Array<{ title: string; text: string }>;

  return (
    <section id="how-it-works" className="scroll-mt-24 border-y border-border bg-surface-muted/40 py-20 sm:py-24">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            eyebrow={t('how.eyebrow')}
            title={t('how.title')}
            subtitle={t('how.subtitle')}
          />
        </Reveal>

        <ol className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <li key={step.title} className="h-full">
              <Reveal delay={index * 0.06} className="h-full">
                <div className="relative h-full rounded-xl border border-border bg-surface p-6 shadow-soft">
                  <div className="flex items-center gap-3">
                    <span className="flex size-9 items-center justify-center rounded-full bg-primary font-display text-sm font-bold text-primary-foreground">
                      {index + 1}
                    </span>
                    {index < steps.length - 1 ? (
                      <ArrowRight aria-hidden="true" className="ml-auto size-4 text-border-strong" />
                    ) : null}
                  </div>
                  <h3 className="mt-4 font-display text-base font-semibold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>

        <Reveal className="mt-10">
          <div className="mx-auto flex max-w-4xl items-start gap-3 rounded-xl border border-warning-accent/40 bg-warning-accent/10 p-4 text-sm leading-relaxed">
            <AlertTriangle aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-warning" />
            <p>{t('how.note')}</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

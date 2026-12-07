import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocale } from '@/app/providers/LocaleProvider';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Reveal } from '@/components/marketing/reveal';
import { SectionHeading } from '@/components/marketing/section-heading';
import { pathForLocale } from '@/lib/routes';

export function FaqSection() {
  const { t } = useTranslation(['home', 'faq']);
  const locale = useLocale();
  const items = t('faq:items', { returnObjects: true }) as Array<{ q: string; a: string }>;
  const preview = items.slice(0, 6);

  return (
    <section id="faq" className="scroll-mt-24 border-y border-border bg-surface-muted/40 py-20 sm:py-24">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            eyebrow={t('home:faqSection.eyebrow')}
            title={t('home:faqSection.title')}
            subtitle={t('home:faqSection.subtitle')}
          />
        </Reveal>

        <Reveal className="mx-auto mt-10 max-w-3xl">
          <div className="rounded-xl border border-border bg-surface px-6 shadow-soft">
            <Accordion type="single" collapsible>
              {preview.map((item, index) => (
                <AccordionItem key={item.q} value={`faq-${index}`}>
                  <AccordionTrigger>{item.q}</AccordionTrigger>
                  <AccordionContent>{item.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

          <div className="mt-6 text-center">
            <Link
              to={pathForLocale('/faq', locale)}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-text underline-offset-4 hover:underline"
            >
              {t('home:faqSection.viewAll')}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

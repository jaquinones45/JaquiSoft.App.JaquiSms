import { BookOpen, Globe, Wrench } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { env } from '@/config/env';
import { PageHeader } from '@/components/layout/page-header';
import { Alert } from '@/components/ui/alert';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

export function SupportPage() {
  const { t } = useTranslation('support');
  const guides = t('guides.items', { returnObjects: true }) as Array<{ title: string; text: string }>;
  const troubleshooting = t('troubleshooting.items', { returnObjects: true }) as Array<{
    title: string;
    steps: string[];
  }>;

  return (
    <div className="container-page py-10 lg:py-14">
      <PageHeader eyebrow={t('eyebrow')} title={t('title')} description={t('subtitle')} />

      <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_1fr]">
        <section className="surface-card p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
            <Globe aria-hidden="true" className="size-5 text-primary-text" />
            {t('contact.title')}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t('contact.text')}</p>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {t('contact.siteLabel')}
              </dt>
              <dd className="mt-0.5">
                <a
                  href={env.companyUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="font-medium text-primary-text underline-offset-4 hover:underline"
                >
                  {env.companyUrl}
                </a>
              </dd>
            </div>
          </dl>
          <p className="mt-4 rounded-lg bg-surface-muted p-3 text-xs leading-relaxed text-muted-foreground">
            {t('contact.note')}
          </p>
        </section>

        <section className="surface-card p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
            <BookOpen aria-hidden="true" className="size-5 text-primary-text" />
            {t('guides.title')}
          </h2>
          <ul className="mt-4 space-y-4">
            {guides.map((guide) => (
              <li key={guide.title}>
                <p className="font-display text-sm font-semibold">{guide.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{guide.text}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-10">
        <h2 className="flex items-center gap-2 font-display text-2xl font-bold">
          <Wrench aria-hidden="true" className="size-5 text-primary-text" />
          {t('troubleshooting.title')}
        </h2>
        <div className="surface-card mt-5 px-6">
          <Accordion type="single" collapsible>
            {troubleshooting.map((item, index) => (
              <AccordionItem key={item.title} value={`troubleshooting-${index}`}>
                <AccordionTrigger>{item.title}</AccordionTrigger>
                <AccordionContent>
                  <ol className="list-decimal space-y-2 pl-5">
                    {item.steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      <div className="mt-8">
        <Alert variant="info">
          <p className="font-display font-semibold text-foreground">{t('future.title')}</p>
          <p>{t('future.text')}</p>
        </Alert>
      </div>
    </div>
  );
}

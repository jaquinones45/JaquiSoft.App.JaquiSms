import { AlertCircle, ArrowRight, Fingerprint, ListChecks, Workflow } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocale } from '@/app/providers/LocaleProvider';
import { Link } from 'react-router-dom';
import { CodeBlock } from '@/components/marketing/code-block';
import { Reveal } from '@/components/marketing/reveal';
import { SectionHeading } from '@/components/marketing/section-heading';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { pathForLocale } from '@/lib/routes';

const tabKeys = ['curl', 'javascript', 'typescript', 'nestjs', 'python', 'php'] as const;

export function DeveloperSection() {
  const { t } = useTranslation('home');
  const locale = useLocale();
  const examples = t('developer.examples', { returnObjects: true }) as Record<string, string[]>;
  const responseLines = t('developer.responseLines', { returnObjects: true }) as string[];
  const errorLines = t('developer.errorLines', { returnObjects: true }) as string[];

  const notes = [
    { icon: Fingerprint, title: t('developer.idempotencyTitle'), text: t('developer.idempotencyText') },
    { icon: ListChecks, title: t('developer.errorsTitle'), text: t('developer.errorsText') },
    { icon: Workflow, title: t('developer.statusTitle'), text: t('developer.statusText') },
  ];

  return (
    <section id="developers" className="scroll-mt-24 py-20 sm:py-24">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            eyebrow={t('developer.eyebrow')}
            title={t('developer.title')}
            subtitle={t('developer.subtitle')}
          />
        </Reveal>

        <Reveal className="mt-12">
          <Tabs defaultValue="curl">
            <TabsList aria-label={t('developer.eyebrow')}>
              {tabKeys.map((key) => (
                <TabsTrigger key={key} value={key}>
                  {t(`developer.tabs.${key}`)}
                </TabsTrigger>
              ))}
            </TabsList>

            {tabKeys.map((key) => (
              <TabsContent key={key} value={key}>
                <CodeBlock
                  code={(examples[key] ?? []).join('\n')}
                  language={key}
                  title={t(`developer.tabs.${key}`)}
                  showLineNumbers
                />
              </TabsContent>
            ))}
          </Tabs>
        </Reveal>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Reveal>
            <div>
              <h3 className="mb-3 flex items-center gap-2 font-display text-sm font-semibold">
                <span aria-hidden="true" className="size-2 rounded-full bg-success" />
                {t('developer.responseTitle')}
              </h3>
              <CodeBlock code={responseLines.join('\n')} language="json" title="202 Accepted" showLineNumbers showCopy={false} />
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                {t('developer.responseNote')}
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.06}>
            <div>
              <h3 className="mb-3 flex items-center gap-2 font-display text-sm font-semibold">
                <span aria-hidden="true" className="size-2 rounded-full bg-error" />
                {t('developer.errorsTitle')}
              </h3>
              <CodeBlock code={errorLines.join('\n')} language="json" title="422 problem+json" showLineNumbers showCopy={false} />
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                {t('developer.errorsText')}
              </p>
            </div>
          </Reveal>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          {notes.map(({ icon: Icon, title, text }, index) => (
            <Reveal key={title} delay={index * 0.05}>
              <article className="h-full rounded-xl border border-border bg-surface p-5 shadow-soft">
                <Icon aria-hidden="true" className="size-5 text-primary-text" />
                <h3 className="mt-3 font-display text-sm font-semibold">{title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{text}</p>
              </article>
            </Reveal>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-sm">
          <Link
            to={pathForLocale('/docs/getting-started', locale)}
            className="inline-flex items-center gap-1 font-semibold text-primary-text underline-offset-4 hover:underline"
          >
            {t('developer.ctaDocs')}
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
          <span aria-hidden="true" className="hidden h-4 w-px bg-border sm:block" />
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <AlertCircle aria-hidden="true" className="size-3.5" />
            {t('developer.responseNoteShort')}
          </span>
        </div>
      </div>
    </section>
  );
}

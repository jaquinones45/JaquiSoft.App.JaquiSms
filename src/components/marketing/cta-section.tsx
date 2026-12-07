import { Link } from 'react-router-dom';
import { BookOpen, Download } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocale } from '@/app/providers/LocaleProvider';
import { Button } from '@/components/ui/button';
import { Reveal } from '@/components/marketing/reveal';
import { pathForLocale } from '@/lib/routes';

export function CtaSection() {
  const { t } = useTranslation('home');
  const locale = useLocale();

  return (
    <section className="py-20 sm:py-24">
      <div className="container-page">
        <Reveal>
          <div className="relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/15 via-surface to-surface p-10 text-center shadow-soft sm:p-14">
            <div
              aria-hidden="true"
              className="absolute -right-20 -top-24 size-72 rounded-full bg-primary/15 blur-3xl"
            />
            <h2 className="relative font-display text-3xl font-bold sm:text-4xl">{t('cta.title')}</h2>
            <p className="relative mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {t('cta.text')}
            </p>
            <div className="relative mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="lg">
                <Link to={pathForLocale('/download', locale)}>
                  <Download aria-hidden="true" />
                  {t('cta.primary')}
                </Link>
              </Button>
              <Button asChild size="lg" variant="secondary">
                <Link to={pathForLocale('/docs', locale)}>
                  <BookOpen aria-hidden="true" />
                  {t('cta.secondary')}
                </Link>
              </Button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

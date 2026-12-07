import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, BookOpen, Download, ShieldCheck, Smartphone, Zap } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocale } from '@/app/providers/LocaleProvider';
import { useLatestRelease } from '@/hooks/useRelease';
import { formatBytes, formatDate } from '@/lib/format';
import { pathForLocale } from '@/lib/routes';
import { Button } from '@/components/ui/button';
import { PhoneMock } from '@/components/marketing/phone-mock';

export function Hero() {
  const { t } = useTranslation(['home', 'common']);
  const locale = useLocale();
  const latest = useLatestRelease();
  const release = latest.data?.kind === 'available' ? latest.data.release : null;
  const api = t('hero.apiCard', { returnObjects: true }) as {
    title: string;
    endpoint: string;
    response: string;
    note: string;
  };

  const chips = [
    { icon: Smartphone, label: t('hero.chipDevice') },
    { icon: ShieldCheck, label: t('hero.chipSecurity') },
    { icon: Zap, label: t('hero.chipWebhooks') },
  ];

  return (
    <section className="relative overflow-hidden pb-20 pt-16 sm:pt-24">
      <div aria-hidden="true" className="grid-backdrop absolute inset-0 -z-10" />
      <div
        aria-hidden="true"
        className="absolute -top-40 left-1/2 -z-10 size-[42rem] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl"
      />

      <div className="container-page grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary-text">
            <span aria-hidden="true" className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary/60" />
              <span className="relative inline-flex size-2 rounded-full bg-primary" />
            </span>
            {t('hero.badge')}
          </span>

          <h1 className="mt-6 font-display text-4xl font-bold leading-[1.08] sm:text-5xl xl:text-6xl">
            {t('hero.title')}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {t('hero.subtitle')}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button asChild size="lg">
              <Link to={pathForLocale('/download', locale)}>
                <Download aria-hidden="true" />
                {t('hero.ctaDownload')}
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link to={pathForLocale('/docs', locale)}>
                <BookOpen aria-hidden="true" />
                {t('hero.ctaDocs')}
              </Link>
            </Button>
          </div>

          <div className="mt-6 min-h-6 text-sm text-muted-foreground" aria-live="polite">
            {latest.isLoading ? (
              <span>{t('common:states.loading')}</span>
            ) : release ? (
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <BadgeCheck aria-hidden="true" className="size-4 text-success-text" />
                <span className="font-semibold text-foreground">
                  v{release.version}
                </span>
                <span aria-hidden="true">·</span>
                <span>{formatBytes(release.sizeBytes, locale)}</span>
                <span aria-hidden="true">·</span>
                <span>{formatDate(release.publishedAt, locale)}</span>
                <span aria-hidden="true">·</span>
                <span>Android {release.minAndroidVersion}+</span>
                <Link
                  to={pathForLocale(`/releases/${release.version}`, locale)}
                  className="inline-flex items-center gap-1 font-semibold text-primary-text underline-offset-4 hover:underline"
                >
                  {t('common:release.viewRelease')}
                  <ArrowRight aria-hidden="true" className="size-3.5" />
                </Link>
              </p>
            ) : (
              <p>{t('common:release.notAvailable')}</p>
            )}
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
            {chips.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2 text-sm text-muted-foreground">
                <Icon aria-hidden="true" className="size-4 text-primary-text" />
                {label}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative animate-reveal">
          <PhoneMock />

          <div className="absolute -left-2 top-8 hidden w-56 rounded-xl border border-border bg-surface p-4 shadow-lift sm:block lg:-left-10">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
              <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
              {api.title}
            </p>
            <code className="mt-2 block font-mono text-[11px] font-semibold text-foreground">
              {api.endpoint}
            </code>
            <p className="mt-2 inline-flex rounded-md bg-success/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-success-text">
              {api.response}
            </p>
            <p className="mt-2 text-[10px] leading-relaxed text-muted-foreground">{api.note}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

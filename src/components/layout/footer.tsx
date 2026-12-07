import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLocale } from '@/app/providers/LocaleProvider';
import { LogoMark } from '@/components/layout/logo';
import { env } from '@/config/env';
import { pathForLocale } from '@/lib/routes';

export function Footer() {
  const { t } = useTranslation('common');
  const locale = useLocale();
  const year = new Date().getFullYear();

  const columns = [
    {
      title: t('footer.product'),
      links: [
        { label: t('footer.download'), to: pathForLocale('/download', locale) },
        { label: t('footer.releases'), to: pathForLocale('/releases', locale) },
        { label: t('footer.integrations'), to: pathForLocale('/integrations', locale) },
        { label: t('footer.faq'), to: pathForLocale('/faq', locale) },
      ],
    },
    {
      title: t('footer.developers'),
      links: [
        { label: t('footer.docs'), to: pathForLocale('/docs', locale) },
        { label: t('footer.support'), to: pathForLocale('/support', locale) },
      ],
    },
    {
      title: t('footer.legal'),
      links: [
        { label: t('footer.privacy'), to: pathForLocale('/privacy', locale) },
        { label: t('footer.terms'), to: pathForLocale('/terms', locale) },
        { label: t('footer.site'), href: env.companyUrl },
      ],
    },
  ];

  return (
    <footer className="border-t border-border bg-surface-muted/50">
      <div className="container-page py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Link
              to={pathForLocale('/', locale)}
              className="inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <LogoMark className="size-8" />
              <span className="font-display text-lg font-bold">
                Jaqui<span className="text-primary-text">SMS</span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {t('brand.tagline')}. {t('footer.disclaimer')}
            </p>
          </div>

          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className="font-display text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                {column.title}
              </h2>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    {'href' in link && link.href ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
                      >
                        {link.label}
                        <span className="sr-only"> ({t('actions.openInNewTab')})</span>
                      </a>
                    ) : (
                      <Link
                        to={(link as { to: string }).to}
                        className="text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>{t('footer.rights', { year })}</p>
          <p>
            {t('footer.language')}: {t(`language.${locale}`)}
          </p>
        </div>
      </div>
    </footer>
  );
}

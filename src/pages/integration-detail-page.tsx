import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocale } from '@/app/providers/LocaleProvider';
import { PageHeader } from '@/components/layout/page-header';
import { DocBlocks } from '@/components/documentation/doc-blocks';
import { Badge } from '@/components/ui/badge';
import { pathForLocale } from '@/lib/routes';
import { track } from '@/services/analytics';
import type { IntegrationPageContent } from '@/types/content';

const ids = ['jaquilead', 'nodejs', 'nestjs', 'python'] as const;
export type IntegrationId = (typeof ids)[number];

export function IntegrationDetailPage({ id }: { id: IntegrationId }) {
  const { t } = useTranslation('integrations');
  const locale = useLocale();
  const content = t(`pages.${id}`, { returnObjects: true }) as IntegrationPageContent;

  useEffect(() => {
    track('integration_view', { integration: id });
  }, [id]);

  return (
    <div className="container-page py-10 lg:py-14">
      <Link
        to={pathForLocale('/integrations', locale)}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        {t('eyebrow')}
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1fr)_240px]">
        <article className="min-w-0">
          <PageHeader
            eyebrow={id === 'jaquilead' ? t('badges.official') : t('badges.example')}
            title={content.title}
            description={content.description}
          >
            <Badge variant={id === 'jaquilead' ? 'success' : 'neutral'}>
              {id === 'jaquilead' ? t('badges.official') : t('badges.example')}
            </Badge>
          </PageHeader>
          <div className="mt-8">
            <DocBlocks blocks={content.blocks} />
          </div>
        </article>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <h2 className="font-display text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {t('title')}
          </h2>
          <ul className="mt-3 space-y-1">
            {ids.map((entry) => (
              <li key={entry}>
                <Link
                  to={pathForLocale(`/integrations/${entry}`, locale)}
                  aria-current={entry === id ? 'page' : undefined}
                  className={
                    entry === id
                      ? 'block rounded-md bg-primary/10 px-3 py-2 text-sm font-semibold text-primary-text'
                      : 'block rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-surface-muted hover:text-foreground'
                  }
                >
                  {t(`cards.${entry}.title`)}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-4 rounded-lg border border-border bg-surface p-3 text-xs leading-relaxed text-muted-foreground">
            {t('subtitle')}
          </p>
        </aside>
      </div>
    </div>
  );
}

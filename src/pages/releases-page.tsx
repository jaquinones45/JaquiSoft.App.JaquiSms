import { RefreshCw, Tags } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/layout/page-header';
import { ReleaseCard } from '@/components/download/release-card';
import { useReleaseHistory } from '@/hooks/useRelease';

export function ReleasesPage() {
  const { t } = useTranslation('releases');
  const history = useReleaseHistory();
  const sorted = [...(history.data?.releases ?? [])].sort((a, b) => b.versionCode - a.versionCode);

  return (
    <div className="container-page py-10 lg:py-14">
      <PageHeader eyebrow={t('eyebrow')} title={t('title')} description={t('subtitle')} />

      <div className="mt-8 space-y-4">
        {history.isLoading ? (
          <p className="text-sm text-muted-foreground">{t('common:states.loading')}</p>
        ) : history.isError ? (
          <Alert variant="error">
            <p className="font-display font-semibold text-foreground">{t('error.title')}</p>
            <p className="mt-1">{t('error.text')}</p>
            <Button
              variant="secondary"
              size="sm"
              className="mt-3"
              onClick={() => void history.refetch()}
            >
              <RefreshCw aria-hidden="true" />
              {t('common:actions.retry')}
            </Button>
          </Alert>
        ) : sorted.length === 0 ? (
          <div className="surface-card flex flex-col items-center gap-3 p-10 text-center">
            <span className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary-text">
              <Tags aria-hidden="true" className="size-6" />
            </span>
            <h2 className="font-display text-lg font-semibold">{t('empty.title')}</h2>
            <p className="max-w-md text-sm text-muted-foreground">{t('empty.text')}</p>
          </div>
        ) : (
          sorted.map((release, index) => (
            <ReleaseCard key={release.version} release={release} isLatest={index === 0} />
          ))
        )}
      </div>
    </div>
  );
}

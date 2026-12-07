import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Download, RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocale } from '@/app/providers/LocaleProvider';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/layout/page-header';
import { CodeBlock } from '@/components/marketing/code-block';
import { ReleaseInformation } from '@/components/download/release-information';
import { ReleaseNotes } from '@/components/download/release-notes';
import { useReleaseByVersion } from '@/hooks/useRelease';
import { pathForLocale } from '@/lib/routes';
import { isDownloadable } from '@/schemas/release';
import { track } from '@/services/analytics';

export function ReleaseDetailPage() {
  const { version = '' } = useParams();
  const { t } = useTranslation(['releases', 'common', 'downloads']);
  const locale = useLocale();
  const decodedVersion = decodeURIComponent(version);
  const { release, isLoading, isError, refetch } = useReleaseByVersion(decodedVersion);

  return (
    <div className="container-page py-10 lg:py-14">
      <Link
        to={pathForLocale('/releases', locale)}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        {t('detail.back')}
      </Link>

      {isLoading ? (
        <p className="mt-8 text-sm text-muted-foreground">{t('common:states.loading')}</p>
      ) : isError && !release ? (
        <div className="mt-8">
          <Alert variant="error">
            <p className="font-display font-semibold text-foreground">{t('error.title')}</p>
            <p className="mt-1">{t('error.text')}</p>
            <Button variant="secondary" size="sm" className="mt-3" onClick={refetch}>
              <RefreshCw aria-hidden="true" />
              {t('common:actions.retry')}
            </Button>
          </Alert>
        </div>
      ) : !release ? (
        <div className="mx-auto mt-10 max-w-lg text-center">
          <p className="font-mono text-xs text-muted-foreground">{decodedVersion}</p>
          <h1 className="mt-2 font-display text-2xl font-bold">{t('detail.notFoundTitle')}</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {t('detail.notFoundText')}
          </p>
          <Button asChild className="mt-6">
            <Link to={pathForLocale('/releases', locale)}>{t('detail.back')}</Link>
          </Button>
        </div>
      ) : (
        <>
          <PageHeader
            eyebrow={t('detail.infoTitle')}
            title={`JaquiSMS ${release.version}`}
            description={t('common:brand.tagline')}
          >
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={release.channel === 'stable' ? 'primary' : 'warning'}>
                {t(`common:release.channelValue.${release.channel}`)}
              </Badge>
              <Badge
                variant={
                  release.status === 'available'
                    ? 'success'
                    : release.status === 'deprecated'
                      ? 'warning'
                      : 'error'
                }
              >
                {t(`common:release.statusValue.${release.status}`)}
              </Badge>
              <span className="text-xs text-muted-foreground">{release.downloadUrl.split('/')[2]}</span>
            </div>
          </PageHeader>

          <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="min-w-0 space-y-8">
              {release.status === 'withdrawn' ? (
                <Alert variant="error">
                  <p className="font-semibold">{t('detail.downloadDisabled')}</p>
                  <p>{t('withdrawnNotice')}</p>
                </Alert>
              ) : null}
              {release.status === 'deprecated' ? (
                <Alert variant="warning">
                  <p>{t('deprecatedNotice')}</p>
                </Alert>
              ) : null}

              <div>
                {isDownloadable(release) ? (
                  <Button asChild size="lg">
                    <a
                      href={release.downloadUrl}
                      download
                      onClick={() => track('apk_download_click', { version: release.version })}
                    >
                      <Download aria-hidden="true" />
                      {t('actions.download')}
                    </a>
                  </Button>
                ) : (
                  <Button size="lg" disabled>
                    <Download aria-hidden="true" />
                    {t('actions.download')}
                  </Button>
                )}
              </div>

              <section>
                <ReleaseNotes release={release} />
              </section>

              <section>
                <h2 className="font-display text-lg font-semibold">{t('detail.securityTitle')}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {t('detail.securityText')}
                </p>
              </section>

              <section>
                <h2 className="font-display text-lg font-semibold">{t('detail.installTitle')}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {t('detail.installText')}
                </p>
              </section>

              <section>
                <h2 className="font-display text-lg font-semibold">{t('detail.checksumTitle')}</h2>
                <div className="mt-3 space-y-3">
                  <CodeBlock
                    code={t('downloads:security.windowsCommand')}
                    language="bash"
                    title="Windows PowerShell"
                  />
                  <CodeBlock
                    code={t('downloads:security.unixCommand')}
                    language="bash"
                    title="macOS / Linux"
                  />
                </div>
              </section>
            </div>

            <aside className="lg:sticky lg:top-24 lg:self-start">
              <ReleaseInformation release={release} />
            </aside>
          </div>
        </>
      )}
    </div>
  );
}

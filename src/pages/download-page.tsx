import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, PackageOpen, Smartphone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocale } from '@/app/providers/LocaleProvider';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { CodeBlock } from '@/components/marketing/code-block';
import { PageHeader } from '@/components/layout/page-header';
import { DeviceNotice } from '@/components/download/device-notice';
import { DownloadButton } from '@/components/download/download-button';
import { ReleaseInformation } from '@/components/download/release-information';
import { ReleaseNotes } from '@/components/download/release-notes';
import { InstallSteps } from '@/components/download/install-steps';
import { useLatestRelease } from '@/hooks/useRelease';
import { pathForLocale } from '@/lib/routes';
import { track } from '@/services/analytics';
import { isDownloadable } from '@/schemas/release';
import { env } from '@/config/env';

export function DownloadPage() {
  const { t } = useTranslation('downloads');
  const locale = useLocale();
  const latest = useLatestRelease();

  useEffect(() => {
    track('download_page_view');
  }, []);

  const release = latest.data?.kind === 'available' ? latest.data.release : null;
  const permissions = t('permissions.items', { returnObjects: true }) as Array<{
    name: string;
    text: string;
  }>;

  return (
    <div className="container-page py-10 lg:py-14">
      <PageHeader
        eyebrow={t('eyebrow')}
        title={t('title')}
        description={t('subtitle')}
      >
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <Badge variant="outline">{t('app.package')}</Badge>
          <span aria-hidden="true">·</span>
          <span>{t('app.developer')}</span>
        </div>
      </PageHeader>

      <div className="mt-8">
        <DeviceNotice />
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-10">
          <section className="surface-card p-6">
            {latest.isLoading ? (
              <Alert variant="info">
                <p>{t('common:release.loading')}</p>
              </Alert>
            ) : latest.isError ? (
              <div className="space-y-3">
                <DownloadButton size="md" />
              </div>
            ) : release ? (
              <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      <Smartphone aria-hidden="true" className="size-4" />
                      {t('app.name')} · Android
                    </p>
                    <p className="mt-1 font-display text-2xl font-bold">
                      v{release.version}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="primary">{t(`common:release.channelValue.${release.channel}`)}</Badge>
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
                  </div>
                </div>

                {release.status === 'withdrawn' ? (
                  <Alert variant="error">
                    <p>{t('warnings.withdrawn')}</p>
                  </Alert>
                ) : null}
                {release.status === 'deprecated' ? (
                  <Alert variant="warning">
                    <p>{t('warnings.deprecated')}</p>
                  </Alert>
                ) : null}

                <DownloadButton showStatus={false} />
                <p className="text-xs text-muted-foreground">
                  {isDownloadable(release)
                    ? t('security.sourceText', { host: env.allowedDownloadHosts[0] })
                    : t('common:release.withdrawnNote')}
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary-text">
                  <PackageOpen aria-hidden="true" className="size-6" />
                </span>
                <div className="min-w-0">
                  <p className="font-display text-lg font-semibold">{t('notReadyTitle')}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {t('notReadyText')}
                  </p>
                  <div className="mt-4">
                    <DownloadButton size="md" />
                  </div>
                </div>
              </div>
            )}
          </section>

          {release ? <ReleaseNotes release={release} /> : null}

          <InstallSteps />

          <section aria-labelledby="permissions-title">
            <h2 id="permissions-title" className="font-display text-2xl font-bold">
              {t('permissions.title')}
            </h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {permissions.map((permission) => (
                <li key={permission.name} className="rounded-lg border border-border bg-surface p-4">
                  <code className="font-mono text-xs font-bold text-primary-text">{permission.name}</code>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {permission.text}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="security-title">
            <h2 id="security-title" className="font-display text-2xl font-bold">
              {t('security.title')}
            </h2>
            <div className="mt-5 space-y-4">
              <div>
                <h3 className="font-display text-sm font-semibold">{t('security.checksumTitle')}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{t('security.checksumText')}</p>
              </div>
              <CodeBlock
                code={t('security.windowsCommand')}
                language="bash"
                title="Windows PowerShell"
                showCopy
              />
              <CodeBlock code={t('security.unixCommand')} language="bash" title="macOS / Linux" showCopy />
              <Alert variant="warning">
                <p className="font-medium text-foreground">{t('security.sourceTitle')}</p>
                <p>{t('security.sourceText', { host: env.allowedDownloadHosts[0] })}</p>
              </Alert>
              <p className="flex items-start gap-2 text-sm leading-relaxed text-muted-foreground">
                <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-warning" />
                {t('security.signatureNote')}
              </p>
            </div>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          {release ? (
            <>
              <h2 className="font-display text-lg font-semibold">{t('releaseInfo.title')}</h2>
              <ReleaseInformation release={release} />
            </>
          ) : null}

          <nav aria-label={t('title')} className="surface-card p-5">
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  to={pathForLocale('/releases', locale)}
                  className="font-medium text-primary-text underline-offset-4 hover:underline"
                >
                  {t('links.releases')}
                </Link>
              </li>
              <li>
                <Link
                  to={pathForLocale('/docs', locale)}
                  className="font-medium text-primary-text underline-offset-4 hover:underline"
                >
                  {t('links.docs')}
                </Link>
              </li>
              <li>
                <Link
                  to={pathForLocale('/support', locale)}
                  className="font-medium text-primary-text underline-offset-4 hover:underline"
                >
                  {t('links.support')}
                </Link>
              </li>
            </ul>
          </nav>
        </aside>
      </div>
    </div>
  );
}

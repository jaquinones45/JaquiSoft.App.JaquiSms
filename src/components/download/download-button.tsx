import { Download, Loader2, RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { useLatestRelease } from '@/hooks/useRelease';
import { track } from '@/services/analytics';
import { ReleaseServiceError } from '@/services/releaseService';
import { isDownloadable } from '@/schemas/release';
import { cn } from '@/lib/utils';
import { env } from '@/config/env';

interface DownloadButtonProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showStatus?: boolean;
}

export function DownloadButton({ className, size = 'lg', showStatus = true }: DownloadButtonProps) {
  const { t } = useTranslation('common');
  const latest = useLatestRelease();
  const release = latest.data?.kind === 'available' ? latest.data.release : null;

  if (latest.isLoading) {
    return (
      <div className={cn('flex flex-col gap-2', className)}>
        <Button size={size} disabled>
          <Loader2 aria-hidden="true" className="animate-spin" />
          {t('release.loading')}
        </Button>
      </div>
    );
  }

  if (latest.isError) {
    const error = latest.error;
    const code = error instanceof ReleaseServiceError ? error.code : 'network';
    const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
    const message =
      offline || code === 'network'
        ? t('release.offline')
        : code === 'invalid-manifest'
          ? t('release.invalid')
          : t('release.error');

    return (
      <div className={cn('flex flex-col gap-2', className)} role="status">
        <Button size={size} variant="secondary" onClick={() => void latest.refetch()}>
          <RefreshCw aria-hidden="true" />
          {t('actions.retry')}
        </Button>
        {showStatus ? (
          <p className="max-w-md text-sm text-muted-foreground">
            {message}{' '}
            <a
              href={env.releaseManifestUrl}
              className="font-medium text-primary-text underline-offset-4 hover:underline"
              target="_blank"
              rel="noreferrer noopener"
            >
              latest.json
            </a>
          </p>
        ) : null}
      </div>
    );
  }

  if (!release || !isDownloadable(release)) {
    return (
      <div className={cn('flex flex-col gap-2', className)}>
        <Button size={size} disabled>
          <Download aria-hidden="true" />
          {t('actions.downloadApk')}
        </Button>
        {showStatus ? (
          <p className="max-w-md text-sm text-muted-foreground">
            {release
              ? t('release.withdrawnNote')
              : t('release.notAvailable')}{' '}
            {release ? null : t('release.unavailableHint')}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <Button asChild size={size}>
        <a
          href={release.downloadUrl}
          download
          onClick={() => track('apk_download_click', { version: release.version })}
        >
          <Download aria-hidden="true" />
          {t('actions.downloadApk')}
          <span className="sr-only">v{release.version}</span>
        </a>
      </Button>
      {showStatus ? (
        <p className="text-sm text-muted-foreground">
          {t('release.version')} {release.version} ·{' '}
          {t('release.channelValue.' + release.channel)}
        </p>
      ) : null}
    </div>
  );
}

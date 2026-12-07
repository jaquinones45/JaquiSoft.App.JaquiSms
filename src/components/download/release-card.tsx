import { Link } from 'react-router-dom';
import { ArrowRight, Download } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocale } from '@/app/providers/LocaleProvider';
import { Badge } from '@/components/ui/badge';
import { formatBytes, formatDate } from '@/lib/format';
import { pathForLocale } from '@/lib/routes';
import type { ReleaseManifest } from '@/schemas/release';
import { isDownloadable } from '@/schemas/release';
import { track } from '@/services/analytics';

export function ReleaseCard({
  release,
  isLatest = false,
}: {
  release: ReleaseManifest;
  isLatest?: boolean;
}) {
  const { t } = useTranslation(['releases', 'common']);
  const locale = useLocale();
  const detailPath = pathForLocale(`/releases/${release.version}`, locale);

  return (
    <article className="surface-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-display text-lg font-bold">v{release.version}</h3>
          {isLatest ? <Badge variant="primary">{t('badges.latest')}</Badge> : null}
          <Badge variant={release.channel === 'stable' ? 'success' : 'warning'}>
            {t(`common:release.channelValue.${release.channel}`)}
          </Badge>
          <Badge
            variant={
              release.status === 'available'
                ? 'neutral'
                : release.status === 'deprecated'
                  ? 'warning'
                  : 'error'
            }
          >
            {t(`common:release.statusValue.${release.status}`)}
          </Badge>
        </div>
        <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span>{formatDate(release.publishedAt, locale)}</span>
          <span aria-hidden="true">·</span>
          <span>{formatBytes(release.sizeBytes, locale)}</span>
          <span aria-hidden="true">·</span>
          <span>Android {release.minAndroidVersion}+</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono">{release.architectures.join(', ')}</span>
        </p>
        {!isDownloadable(release) ? (
          <p className="mt-2 text-xs font-medium text-error">{t('withdrawnNotice')}</p>
        ) : null}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {isDownloadable(release) ? (
          <a
            href={release.downloadUrl}
            download
            onClick={() => track('apk_download_click', { version: release.version })}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            <Download aria-hidden="true" className="size-4" />
            {t('actions.download')}
          </a>
        ) : null}
        <Link
          to={detailPath}
          className="inline-flex items-center gap-1 rounded-lg border border-border px-3.5 py-2 text-sm font-semibold transition-colors hover:bg-surface-muted"
        >
          {t('actions.details')}
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
    </article>
  );
}

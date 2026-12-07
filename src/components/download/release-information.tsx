import { useTranslation } from 'react-i18next';
import type { ReactNode } from 'react';
import { useLocale } from '@/app/providers/LocaleProvider';
import { Badge } from '@/components/ui/badge';
import { ChecksumVerification } from '@/components/download/checksum-verification';
import { formatBytes, formatDate } from '@/lib/format';
import type { ReleaseManifest } from '@/schemas/release';
import { cn } from '@/lib/utils';

export function ReleaseInformation({
  release,
  className,
}: {
  release: ReleaseManifest;
  className?: string;
}) {
  const { t } = useTranslation(['downloads', 'common']);
  const locale = useLocale();

  const rows: Array<{ label: string; value: ReactNode }> = [
    {
      label: t('common:release.version'),
      value: <span className="font-mono font-semibold">{release.version}</span>,
    },
    {
      label: t('downloads:releaseInfo.versionCode'),
      value: <span className="font-mono">{release.versionCode}</span>,
    },
    {
      label: t('common:release.published'),
      value: formatDate(release.publishedAt, locale),
    },
    { label: t('downloads:releaseInfo.size'), value: formatBytes(release.sizeBytes, locale) },
    {
      label: t('downloads:releaseInfo.minAndroid'),
      value: `Android ${release.minAndroidVersion}+ (minSdk ${release.minSdk})`,
    },
    {
      label: t('downloads:releaseInfo.architectures'),
      value: release.architectures.join(', '),
    },
    {
      label: t('common:release.channel'),
      value: (
        <Badge variant={release.channel === 'stable' ? 'primary' : 'warning'}>
          {t(`common:release.channelValue.${release.channel}`)}
        </Badge>
      ),
    },
    {
      label: t('downloads:releaseInfo.status'),
      value: (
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
      ),
    },
  ];

  return (
    <div className={cn('surface-card overflow-hidden', className)}>
      <dl className="divide-y divide-border">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-4 px-5 py-3.5">
            <dt className="text-sm text-muted-foreground">{row.label}</dt>
            <dd className="text-right text-sm">{row.value}</dd>
          </div>
        ))}
        <div className="px-5 py-3.5">
          <dt className="text-sm text-muted-foreground">{t('downloads:releaseInfo.checksum')}</dt>
          <dd className="mt-2">
            <ChecksumVerification sha256={release.sha256} />
          </dd>
        </div>
      </dl>
    </div>
  );
}

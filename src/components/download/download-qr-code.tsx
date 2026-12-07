import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type * as QrReact from 'qrcode.react';
import { useLocale } from '@/app/providers/LocaleProvider';
import { track } from '@/services/analytics';
import { absoluteUrl, pathForLocale } from '@/lib/routes';
import { cn } from '@/lib/utils';

type QrModule = typeof QrReact;

export function DownloadQRCode({ className }: { className?: string }) {
  const { t } = useTranslation('downloads');
  const locale = useLocale();
  const url = absoluteUrl(pathForLocale('/download', locale));
  const [QR, setQR] = useState<QrModule['QRCodeSVG'] | null>(null);

  useEffect(() => {
    track('download_qr_view');
    let cancelled = false;
    void import('qrcode.react').then((module) => {
      if (!cancelled) setQR(() => module.QRCodeSVG);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <figure
      className={cn(
        'flex flex-col items-center gap-3 rounded-xl border border-border bg-white p-5 text-center',
        className,
      )}
    >
      <div
        role="img"
        aria-label={t('qr.alt')}
        className="flex size-36 items-center justify-center rounded-md bg-slate-100"
      >
        {QR ? (
          <QR
            value={url}
            size={144}
            level="M"
            bgColor="#ffffff"
            fgColor="#0f172a"
            marginSize={0}
            aria-hidden="true"
          />
        ) : null}
      </div>
      <figcaption>
        <p className="font-display text-sm font-semibold text-slate-900">{t('qr.title')}</p>
        <p className="mt-1 max-w-[220px] text-xs leading-relaxed text-slate-600">{t('qr.text')}</p>
      </figcaption>
    </figure>
  );
}

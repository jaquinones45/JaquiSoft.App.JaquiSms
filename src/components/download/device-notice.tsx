import { Apple, Monitor, Smartphone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useDevice } from '@/hooks/useDevice';
import { Alert } from '@/components/ui/alert';
import { DownloadQRCode } from '@/components/download/download-qr-code';

export function DeviceNotice() {
  const { t } = useTranslation('downloads');
  const device = useDevice();

  if (device === 'ios') {
    return (
      <div className="grid items-center gap-6 sm:grid-cols-[1fr_auto]">
        <Alert variant="warning">
          <p className="flex items-center gap-2 font-display font-semibold text-foreground">
            <Apple aria-hidden="true" className="size-4" />
            {t('device.ios.title')}
          </p>
          <p className="mt-1">{t('device.ios.text')}</p>
        </Alert>
        <DownloadQRCode className="mx-auto" />
      </div>
    );
  }

  if (device === 'desktop') {
    return (
      <div className="grid items-center gap-6 sm:grid-cols-[1fr_auto]">
        <Alert variant="info">
          <p className="flex items-center gap-2 font-display font-semibold text-foreground">
            <Monitor aria-hidden="true" className="size-4" />
            {t('device.desktop.title')}
          </p>
          <p className="mt-1">{t('device.desktop.text')}</p>
        </Alert>
        <DownloadQRCode className="mx-auto" />
      </div>
    );
  }

  return (
    <Alert variant="success">
      <p className="flex items-center gap-2 font-display font-semibold text-foreground">
        <Smartphone aria-hidden="true" className="size-4" />
        {t('device.android.title')}
      </p>
      <p className="mt-1">{t('device.android.text')}</p>
    </Alert>
  );
}

import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Alert } from '@/components/ui/alert';

export function InstallSteps() {
  const { t } = useTranslation('downloads');
  const steps = t('install.steps', { returnObjects: true }) as string[];

  return (
    <section aria-labelledby="install-title">
      <h2 id="install-title" className="font-display text-2xl font-bold">
        {t('install.title')}
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">{t('install.subtitle')}</p>

      <ol className="mt-6 space-y-3">
        {steps.map((step, index) => (
          <li
            key={step}
            className="flex items-start gap-3 rounded-lg border border-border bg-surface p-4"
          >
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 font-display text-xs font-bold text-primary-text">
              {index + 1}
            </span>
            <p className="pt-0.5 text-sm leading-relaxed">{step}</p>
          </li>
        ))}
      </ol>

      <div className="mt-6 space-y-3">
        <Alert variant="info">
          <p className="flex items-center gap-2 font-medium text-foreground">
            <ShieldCheck aria-hidden="true" className="size-4" />
            {t('install.sourceNote')}
          </p>
        </Alert>
        <Alert variant="warning">
          <p className="flex items-center gap-2 font-medium text-foreground">
            <ShieldAlert aria-hidden="true" className="size-4" />
            {t('install.playProtectNote')}
          </p>
        </Alert>
      </div>
    </section>
  );
}

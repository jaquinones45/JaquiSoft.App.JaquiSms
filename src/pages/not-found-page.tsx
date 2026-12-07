import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocale } from '@/app/providers/LocaleProvider';
import { Button } from '@/components/ui/button';
import { pathForLocale } from '@/lib/routes';

export function NotFoundPage() {
  const { t } = useTranslation('notfound');
  const locale = useLocale();

  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary-text">
        <Compass aria-hidden="true" className="size-8" />
      </span>
      <p className="mt-6 font-mono text-sm font-bold tracking-[0.3em] text-primary-text">{t('code')}</p>
      <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">{t('title')}</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">{t('text')}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link to={pathForLocale('/', locale)}>{t('home')}</Link>
        </Button>
        <Button asChild variant="secondary">
          <Link to={pathForLocale('/docs', locale)}>{t('docs')}</Link>
        </Button>
        <Button asChild variant="ghost">
          <Link to={pathForLocale('/download', locale)}>{t('download')}</Link>
        </Button>
      </div>
    </div>
  );
}

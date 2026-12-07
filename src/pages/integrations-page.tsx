import { useTranslation } from 'react-i18next';
import { useLocale } from '@/app/providers/LocaleProvider';
import { PageHeader } from '@/components/layout/page-header';
import { IntegrationCard, integrationRoutes } from '@/components/marketing/integrations-section';
import { pathForLocale } from '@/lib/routes';

export function IntegrationsPage() {
  const { t } = useTranslation(['integrations', 'home']);
  const locale = useLocale();
  const ids = ['jaquilead', 'nodejs', 'nestjs', 'python', 'php', 'rest'] as const;
  const kinds: Record<string, 'official' | 'example' | 'generic'> = {
    jaquilead: 'official',
    nodejs: 'example',
    nestjs: 'example',
    python: 'example',
    php: 'example',
    rest: 'generic',
  };
  const descriptions = t('home:integrations.cards', { returnObjects: true }) as Record<
    string,
    string
  >;

  return (
    <div className="container-page py-10 lg:py-14">
      <PageHeader eyebrow={t('eyebrow')} title={t('title')} description={t('subtitle')} />

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ids.map((id) => (
          <IntegrationCard
            key={id}
            title={t(`cards.${id}.title`)}
            description={descriptions[id]}
            kind={kinds[id]}
            cta={t(`cards.${id}.cta`)}
            to={pathForLocale(integrationRoutes[id], locale)}
          />
        ))}
      </div>
    </div>
  );
}

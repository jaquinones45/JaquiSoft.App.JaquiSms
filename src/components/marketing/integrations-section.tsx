import { Link } from 'react-router-dom';
import { ArrowUpRight, Braces, FileCode2, Share2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocale } from '@/app/providers/LocaleProvider';
import { Badge } from '@/components/ui/badge';
import { Reveal } from '@/components/marketing/reveal';
import { SectionHeading } from '@/components/marketing/section-heading';
import { pathForLocale } from '@/lib/routes';

export const integrationRoutes: Record<string, string> = {
  jaquilead: '/integrations/jaquilead',
  nodejs: '/integrations/nodejs',
  nestjs: '/integrations/nestjs',
  python: '/integrations/python',
  php: '/docs/send-sms',
  rest: '/docs/send-sms',
};

export function IntegrationCard({
  title,
  description,
  kind,
  cta,
  to,
}: {
  title: string;
  description: string;
  kind: 'official' | 'example' | 'generic';
  cta: string;
  to: string;
}) {
  const { t } = useTranslation('home');
  const Icon = kind === 'official' ? Share2 : kind === 'generic' ? Braces : FileCode2;
  const badge = t(`integrations.${kind}`);

  return (
    <Link
      to={to}
      className="group flex h-full flex-col rounded-xl border border-border bg-surface p-6 shadow-soft transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="inline-flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary-text">
          <Icon aria-hidden="true" className="size-5" />
        </span>
        <Badge variant={kind === 'official' ? 'success' : 'neutral'}>{badge}</Badge>
      </div>
      <h3 className="mt-4 font-display text-lg font-semibold">{title}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{description}</p>
      <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary-text">
        {cta}
        <ArrowUpRight
          aria-hidden="true"
          className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        />
      </span>
    </Link>
  );
}

export function IntegrationsSection() {
  const { t } = useTranslation(['home', 'integrations']);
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

  return (
    <section id="integrations" className="scroll-mt-24 border-y border-border bg-surface-muted/40 py-20 sm:py-24">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            eyebrow={t('home:integrations.eyebrow')}
            title={t('home:integrations.title')}
            subtitle={t('home:integrations.subtitle')}
          />
        </Reveal>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ids.map((id, index) => (
            <Reveal key={id} delay={Math.min(index * 0.04, 0.2)}>
              <IntegrationCard
                title={t(`integrations:cards.${id}.title`)}
                description={t(`home:integrations.cards.${id}`)}
                kind={kinds[id]}
                cta={t(`integrations:cards.${id}.cta`)}
                to={pathForLocale(integrationRoutes[id], locale)}
              />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

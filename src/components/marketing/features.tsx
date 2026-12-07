import {
  Activity,
  BarChart3,
  Braces,
  History,
  KeyRound,
  Layers,
  RadioTower,
  ShieldCheck,
  Signal,
  Smartphone,
  Webhook,
  Wifi,
  type LucideIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Reveal } from '@/components/marketing/reveal';
import { SectionHeading } from '@/components/marketing/section-heading';

const icons: Record<string, LucideIcon> = {
  gateway: Smartphone,
  sim: Signal,
  dualSim: Layers,
  rest: Braces,
  apiKeys: KeyRound,
  devices: Wifi,
  webhooks: Webhook,
  history: History,
  statuses: Activity,
  metrics: BarChart3,
  websocket: RadioTower,
  auth: ShieldCheck,
};

export function Features() {
  const { t } = useTranslation('home');
  const items = t('features.items', { returnObjects: true }) as Array<{
    id: string;
    title: string;
    description: string;
  }>;

  return (
    <section id="features" className="scroll-mt-24 py-20 sm:py-24">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            eyebrow={t('features.eyebrow')}
            title={t('features.title')}
            subtitle={t('features.subtitle')}
          />
        </Reveal>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => {
            const Icon = icons[item.id] ?? Braces;
            return (
              <Reveal key={item.id} delay={Math.min(index * 0.03, 0.2)}>
                <article className="group h-full rounded-xl border border-border bg-surface p-6 shadow-soft transition-colors hover:border-primary/40">
                  <span className="inline-flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary-text">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <h3 className="mt-4 font-display text-base font-semibold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

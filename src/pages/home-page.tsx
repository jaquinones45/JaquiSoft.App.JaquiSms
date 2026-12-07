import { useEffect } from 'react';
import { Hero } from '@/components/marketing/hero';
import { Features } from '@/components/marketing/features';
import { HowItWorks } from '@/components/marketing/how-it-works';
import { DeveloperSection } from '@/components/marketing/developer-section';
import { IntegrationsSection } from '@/components/marketing/integrations-section';
import { UseCases } from '@/components/marketing/use-cases';
import { FaqSection } from '@/components/marketing/faq-section';
import { CtaSection } from '@/components/marketing/cta-section';
import { track } from '@/services/analytics';

export function HomePage() {
  useEffect(() => {
    track('landing_view');
  }, []);

  return (
    <>
      <Hero />
      <Features />
      <HowItWorks />
      <DeveloperSection />
      <IntegrationsSection />
      <UseCases />
      <FaqSection />
      <CtaSection />
    </>
  );
}

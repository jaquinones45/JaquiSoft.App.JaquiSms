import { Route, Routes } from 'react-router-dom';
import type { Locale } from '@/lib/routes';
import { Layout } from '@/app/layout';
import { HomePage } from '@/pages/home-page';
import { DownloadPage } from '@/pages/download-page';
import { ReleasesPage } from '@/pages/releases-page';
import { ReleaseDetailPage } from '@/pages/release-detail-page';
import { DocsPage } from '@/pages/docs-page';
import { IntegrationsPage } from '@/pages/integrations-page';
import { IntegrationDetailPage } from '@/pages/integration-detail-page';
import { FaqPage } from '@/pages/faq-page';
import { SupportPage } from '@/pages/support-page';
import { LegalPage } from '@/pages/legal-page';
import { NotFoundPage } from '@/pages/not-found-page';

function localeRoutes(locale: Locale) {
  const path = locale === 'es' ? '/' : '/en';
  return (
    <Route key={locale} path={path} element={<Layout />}>
      <Route index element={<HomePage />} />
      <Route path="download" element={<DownloadPage />} />
      <Route path="releases" element={<ReleasesPage />} />
      <Route path="releases/:version" element={<ReleaseDetailPage />} />
      <Route path="docs" element={<DocsPage pageId="docs" />} />
      <Route path="docs/getting-started" element={<DocsPage pageId="docsGettingStarted" />} />
      <Route path="docs/authentication" element={<DocsPage pageId="docsAuthentication" />} />
      <Route path="docs/send-sms" element={<DocsPage pageId="docsSendSms" />} />
      <Route path="docs/message-status" element={<DocsPage pageId="docsMessageStatus" />} />
      <Route path="docs/webhooks" element={<DocsPage pageId="docsWebhooks" />} />
      <Route path="docs/errors" element={<DocsPage pageId="docsErrors" />} />
      <Route path="docs/rate-limits" element={<DocsPage pageId="docsRateLimits" />} />
      <Route path="integrations" element={<IntegrationsPage />} />
      <Route path="integrations/jaquilead" element={<IntegrationDetailPage id="jaquilead" />} />
      <Route path="integrations/nodejs" element={<IntegrationDetailPage id="nodejs" />} />
      <Route path="integrations/nestjs" element={<IntegrationDetailPage id="nestjs" />} />
      <Route path="integrations/python" element={<IntegrationDetailPage id="python" />} />
      <Route path="faq" element={<FaqPage />} />
      <Route path="support" element={<SupportPage />} />
      <Route path="privacy" element={<LegalPage document="privacy" />} />
      <Route path="terms" element={<LegalPage document="terms" />} />
    </Route>
  );
}

export function App() {
  return (
    <Routes>
      {localeRoutes('es')}
      {localeRoutes('en')}
      <Route path="*" element={<Layout><NotFoundPage /></Layout>} />
    </Routes>
  );
}

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@/styles/index.css';
import { App } from '@/app/App';
import { AppProviders } from '@/app/providers/AppProviders';
import { LocaleProvider } from '@/app/providers/LocaleProvider';
import { i18n } from '@/lib/i18n';
import { localeFromPath } from '@/lib/routes';

async function bootstrap() {
  await i18n.changeLanguage(localeFromPath(window.location.pathname));

  const container = document.getElementById('root');
  if (!container) throw new Error('Root container #root was not found');

  createRoot(container).render(
    <StrictMode>
      <AppProviders>
        <BrowserRouter>
          <LocaleProvider>
            <App />
          </LocaleProvider>
        </BrowserRouter>
      </AppProviders>
    </StrictMode>,
  );
}

void bootstrap();

import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { App } from '@/app/App';
import { AppProviders, createQueryClient } from '@/app/providers/AppProviders';
import { LocaleProvider } from '@/app/providers/LocaleProvider';
import { i18n } from '@/lib/i18n';
import { buildSeoMeta, renderSeoHead } from '@/lib/seo';
import { localeFromPath, routeIdFromPath, stripLocale } from '@/lib/routes';

export interface RenderResult {
  html: string;
  head: string;
  lang: 'es' | 'en';
  routeId: string;
}

export async function render(url: string): Promise<RenderResult> {
  const pathname = url.split('?')[0] ?? '/';
  const locale = localeFromPath(pathname);
  await i18n.changeLanguage(locale);

  const queryClient = createQueryClient();
  const html = renderToString(
    <AppProviders queryClient={queryClient}>
      <MemoryRouter initialEntries={[url]}>
        <LocaleProvider>
          <App />
        </LocaleProvider>
      </MemoryRouter>
    </AppProviders>,
  );
  // Queries created during SSR schedule GC timers that would keep Node alive.
  queryClient.clear();

  const base = stripLocale(pathname);
  const routeId = routeIdFromPath(pathname);
  const version =
    routeId === 'releaseDetail' ? decodeURIComponent(base.slice('/releases/'.length)) : undefined;
  const meta = buildSeoMeta(routeId, locale, { path: base, version });

  return { html, head: renderSeoHead(meta), lang: locale, routeId };
}

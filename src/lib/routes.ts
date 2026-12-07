import routesData from '@/app/router/routes.json';
import { env } from '@/config/env';

export type Locale = 'es' | 'en';

export interface RouteDefinition {
  id: string;
  path: string;
  prerender: boolean;
  changeFreq: 'weekly' | 'monthly' | 'yearly';
  priority: number;
}

export const routes: RouteDefinition[] = routesData as unknown as RouteDefinition[];

export const DOC_PAGE_IDS = [
  'docs',
  'docsGettingStarted',
  'docsAuthentication',
  'docsSendSms',
  'docsMessageStatus',
  'docsWebhooks',
  'docsErrors',
  'docsRateLimits',
] as const;

export type DocPageId = (typeof DOC_PAGE_IDS)[number];

export const DOC_PAGE_PATHS: Record<DocPageId, string> = {
  docs: '/docs',
  docsGettingStarted: '/docs/getting-started',
  docsAuthentication: '/docs/authentication',
  docsSendSms: '/docs/send-sms',
  docsMessageStatus: '/docs/message-status',
  docsWebhooks: '/docs/webhooks',
  docsErrors: '/docs/errors',
  docsRateLimits: '/docs/rate-limits',
};

export const DOC_NAV_KEYS: Record<DocPageId, string> = {
  docs: 'overview',
  docsGettingStarted: 'gettingStarted',
  docsAuthentication: 'authentication',
  docsSendSms: 'sendSms',
  docsMessageStatus: 'messageStatus',
  docsWebhooks: 'webhooks',
  docsErrors: 'errors',
  docsRateLimits: 'rateLimits',
};

export function routeById(id: string): RouteDefinition | undefined {
  return routes.find((route) => route.id === id);
}

export function localeFromPath(pathname: string): Locale {
  return pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'es';
}

export function stripLocale(pathname: string): string {
  if (pathname === '/en') return '/';
  if (pathname.startsWith('/en/')) return pathname.slice(3) || '/';
  return pathname || '/';
}

export function pathForLocale(path: string, locale: Locale): string {
  if (locale === 'es') return path;
  return path === '/' ? '/en' : `/en${path}`;
}

export function routeIdFromPath(pathname: string): string {
  const base = stripLocale(pathname);
  if (base.startsWith('/releases/') && base !== '/releases') return 'releaseDetail';
  const route = routes.find((entry) => entry.path === base);
  return route?.id ?? 'notFound';
}

export function absoluteUrl(path: string): string {
  const base = env.siteUrl.replace(/\/+$/, '');
  return `${base}${path === '/' ? '' : path}`;
}

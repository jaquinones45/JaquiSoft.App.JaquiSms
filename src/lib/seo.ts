import i18n from '@/lib/i18n';
import { absoluteUrl, pathForLocale, routeById, type Locale } from '@/lib/routes';

export interface SeoMeta {
  title: string;
  description: string;
  canonical: string;
  alternates: { es: string; en: string };
  lang: Locale;
  ogImage: string;
  robots: string;
  jsonLd: string | null;
}

const OG_IMAGE_PATH = '/images/og-default.png';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function safeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

function buildJsonLd(routeId: string, locale: Locale): string | null {
  const t = i18n.getFixedT(locale, 'seo');
  const site = absoluteUrl(pathForLocale('/', locale));

  if (routeId === 'home' || routeId === 'download') {
    return safeJsonLd({
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'JaquiSMS Gateway',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Android 8.0 or newer',
      url: site,
      description: t(`${routeId}.description`),
      publisher: {
        '@type': 'Organization',
        name: 'JaquiSoft',
        url: 'https://jaquisoft.com',
      },
    });
  }

  if (routeId === 'faq') {
    const items = i18n.getFixedT(locale, 'faq')('items', { returnObjects: true }) as Array<{
      q: string;
      a: string;
    }>;
    return safeJsonLd({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: items.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    });
  }

  return null;
}

export function buildSeoMeta(
  routeId: string,
  locale: Locale,
  options: { path?: string; version?: string } = {},
): SeoMeta {
  const t = i18n.getFixedT(locale, 'seo');
  const route = routeById(routeId);
  const basePath = options.path ?? route?.path ?? '/';
  let title = t(`${routeId}.title`);
  let description = t(`${routeId}.description`);

  if (routeId === 'releaseDetail') {
    title = options.version ? `JaquiSMS ${options.version} — JaquiSMS` : t('releaseDetail.title');
    description = options.version
      ? locale === 'es'
        ? `Detalle de JaquiSMS Gateway ${options.version}: requisitos, checksum, novedades y descarga.`
        : `JaquiSMS Gateway ${options.version} details: requirements, checksum, release notes and download.`
      : t('releaseDetail.description');
  }

  const canonicalPath = pathForLocale(basePath, locale);

  return {
    title,
    description,
    canonical: absoluteUrl(canonicalPath),
    alternates: {
      es: absoluteUrl(pathForLocale(basePath, 'es')),
      en: absoluteUrl(pathForLocale(basePath, 'en')),
    },
    lang: locale,
    ogImage: absoluteUrl(OG_IMAGE_PATH),
    robots: routeId === 'notFound' ? 'noindex, nofollow' : 'index, follow',
    jsonLd: buildJsonLd(routeId, locale),
  };
}

export function renderSeoHead(meta: SeoMeta): string {
  const lines = [
    `<title>${escapeHtml(meta.title)}</title>`,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="robots" content="${meta.robots}" />`,
    `<link rel="canonical" href="${escapeHtml(meta.canonical)}" />`,
    `<link rel="alternate" hreflang="es" href="${escapeHtml(meta.alternates.es)}" />`,
    `<link rel="alternate" hreflang="en" href="${escapeHtml(meta.alternates.en)}" />`,
    `<link rel="alternate" hreflang="x-default" href="${escapeHtml(meta.alternates.es)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="JaquiSMS" />`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
    `<meta property="og:url" content="${escapeHtml(meta.canonical)}" />`,
    `<meta property="og:image" content="${escapeHtml(meta.ogImage)}" />`,
    `<meta property="og:locale" content="${meta.lang === 'es' ? 'es_CO' : 'en_US'}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(meta.ogImage)}" />`,
  ];

  if (meta.jsonLd) {
    lines.push(`<script type="application/ld+json">${meta.jsonLd}</script>`);
  }

  return lines.join('\n    ');
}

function upsertMeta(selector: string, create: () => HTMLElement, apply: (el: HTMLElement) => void) {
  let element = document.head.querySelector<HTMLElement>(selector);
  if (!element) {
    element = create();
    document.head.appendChild(element);
  }
  apply(element);
}

function upsertLink(rel: string, href: string, hreflang?: string) {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]`;
  upsertMeta(
    selector,
    () => {
      const link = document.createElement('link');
      link.rel = rel;
      if (hreflang) link.hreflang = hreflang;
      return link;
    },
    (element) => {
      (element as HTMLLinkElement).href = href;
    },
  );
}

export function applySeoToDocument(meta: SeoMeta): void {
  if (typeof document === 'undefined') return;

  document.title = meta.title;
  document.documentElement.lang = meta.lang;

  upsertMeta(
    'meta[name="description"]',
    () => {
      const element = document.createElement('meta');
      element.name = 'description';
      return element;
    },
    (element) => element.setAttribute('content', meta.description),
  );

  upsertMeta(
    'meta[name="robots"]',
    () => {
      const element = document.createElement('meta');
      element.name = 'robots';
      return element;
    },
    (element) => element.setAttribute('content', meta.robots),
  );

  upsertLink('canonical', meta.canonical);
  upsertLink('alternate', meta.alternates.es, 'es');
  upsertLink('alternate', meta.alternates.en, 'en');
  upsertLink('alternate', meta.alternates.es, 'x-default');

  const og: Array<[string, string]> = [
    ['og:type', 'website'],
    ['og:title', meta.title],
    ['og:description', meta.description],
    ['og:url', meta.canonical],
    ['og:image', meta.ogImage],
    ['og:locale', meta.lang === 'es' ? 'es_CO' : 'en_US'],
  ];

  for (const [property, content] of og) {
    upsertMeta(
      `meta[property="${property}"]`,
      () => {
        const element = document.createElement('meta');
        element.setAttribute('property', property);
        return element;
      },
      (element) => element.setAttribute('content', content),
    );
  }

  const twitter: Array<[string, string]> = [
    ['twitter:card', 'summary_large_image'],
    ['twitter:title', meta.title],
    ['twitter:description', meta.description],
    ['twitter:image', meta.ogImage],
  ];

  for (const [name, content] of twitter) {
    upsertMeta(
      `meta[name="${name}"]`,
      () => {
        const element = document.createElement('meta');
        element.name = name;
        return element;
      },
      (element) => element.setAttribute('content', content),
    );
  }

  const existingJsonLd = document.head.querySelector('script[data-seo-jsonld]');
  if (meta.jsonLd) {
    const script =
      existingJsonLd ??
      (() => {
        const element = document.createElement('script');
        element.type = 'application/ld+json';
        element.dataset.seoJsonld = 'true';
        document.head.appendChild(element);
        return element;
      })();
    script.textContent = meta.jsonLd;
  } else if (existingJsonLd) {
    existingJsonLd.remove();
  }
}

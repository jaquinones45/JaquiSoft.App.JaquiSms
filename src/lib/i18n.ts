import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import enCommon from '@/locales/en/common.json';
import enDocs from '@/locales/en/docs.json';
import enDownloads from '@/locales/en/downloads.json';
import enFaq from '@/locales/en/faq.json';
import enHome from '@/locales/en/home.json';
import enIntegrations from '@/locales/en/integrations.json';
import enLegal from '@/locales/en/legal.json';
import enNotFound from '@/locales/en/notfound.json';
import enReleases from '@/locales/en/releases.json';
import enSeo from '@/locales/en/seo.json';
import enSupport from '@/locales/en/support.json';
import esCommon from '@/locales/es/common.json';
import esDocs from '@/locales/es/docs.json';
import esDownloads from '@/locales/es/downloads.json';
import esFaq from '@/locales/es/faq.json';
import esHome from '@/locales/es/home.json';
import esIntegrations from '@/locales/es/integrations.json';
import esLegal from '@/locales/es/legal.json';
import esNotFound from '@/locales/es/notfound.json';
import esReleases from '@/locales/es/releases.json';
import esSeo from '@/locales/es/seo.json';
import esSupport from '@/locales/es/support.json';

export const resources = {
  es: {
    common: esCommon,
    seo: esSeo,
    home: esHome,
    downloads: esDownloads,
    releases: esReleases,
    docs: esDocs,
    integrations: esIntegrations,
    faq: esFaq,
    support: esSupport,
    legal: esLegal,
    notfound: esNotFound,
  },
  en: {
    common: enCommon,
    seo: enSeo,
    home: enHome,
    downloads: enDownloads,
    releases: enReleases,
    docs: enDocs,
    integrations: enIntegrations,
    faq: enFaq,
    support: enSupport,
    legal: enLegal,
    notfound: enNotFound,
  },
} as const;

export const SUPPORTED_LOCALES = ['es', 'en'] as const;
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

void i18n.use(initReactI18next).init({
  resources,
  lng: 'es',
  fallbackLng: 'es',
  supportedLngs: SUPPORTED_LOCALES,
  defaultNS: 'common',
  ns: Object.keys(resources.es),
  interpolation: { escapeValue: false },
  initImmediate: false,
  returnNull: false,
});

export { i18n };
export default i18n;

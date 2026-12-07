import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { i18n, SUPPORTED_LOCALES, type SupportedLocale } from '@/lib/i18n';
import { localeFromPath } from '@/lib/routes';

const LocaleContext = createContext<SupportedLocale>('es');

export function LocaleProvider({ children }: { children: ReactNode }) {
  const location = useLocation();
  const locale = useMemo(() => localeFromPath(location.pathname), [location.pathname]);

  useEffect(() => {
    if (i18n.language !== locale) {
      void i18n.changeLanguage(locale);
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale;
    }
  }, [locale]);

  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export function useLocale(): SupportedLocale {
  return useContext(LocaleContext);
}

export { SUPPORTED_LOCALES };
export type { SupportedLocale };

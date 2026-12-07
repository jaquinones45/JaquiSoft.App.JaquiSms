import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useLocale } from '@/app/providers/LocaleProvider';
import { applySeoToDocument, buildSeoMeta } from '@/lib/seo';
import { routeIdFromPath, stripLocale } from '@/lib/routes';

export function SeoManager() {
  const location = useLocation();
  const locale = useLocale();

  useEffect(() => {
    const base = stripLocale(location.pathname);
    const routeId = routeIdFromPath(location.pathname);
    const version = base.startsWith('/releases/') ? decodeURIComponent(base.slice(10)) : undefined;
    const meta = buildSeoMeta(routeId, locale, { path: base, version });
    applySeoToDocument(meta);
  }, [location.pathname, locale]);

  return null;
}

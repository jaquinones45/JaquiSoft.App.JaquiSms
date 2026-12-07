import { describe, expect, it } from 'vitest';
import {
  absoluteUrl,
  localeFromPath,
  pathForLocale,
  routeById,
  routeIdFromPath,
  routes,
  stripLocale,
} from '@/lib/routes';
import { env } from '@/config/env';

describe('locale routing', () => {
  it('detecta el locale desde el prefijo /en', () => {
    expect(localeFromPath('/')).toBe('es');
    expect(localeFromPath('/en')).toBe('en');
    expect(localeFromPath('/en/docs')).toBe('en');
    expect(localeFromPath('/english')).toBe('es');
    expect(localeFromPath('/docs/en')).toBe('es');
  });

  it('elimina el prefijo de locale sin perder la ruta', () => {
    expect(stripLocale('/en')).toBe('/');
    expect(stripLocale('/en/docs')).toBe('/docs');
    expect(stripLocale('/download')).toBe('/download');
    expect(stripLocale('')).toBe('/');
  });

  it('construye rutas por locale', () => {
    expect(pathForLocale('/', 'es')).toBe('/');
    expect(pathForLocale('/', 'en')).toBe('/en');
    expect(pathForLocale('/releases/1.0.0', 'en')).toBe('/en/releases/1.0.0');
  });

  it('genera URLs absolutas con el dominio configurado', () => {
    expect(absoluteUrl('/')).toBe(env.siteUrl.replace(/\/+$/, ''));
    expect(absoluteUrl('/en/docs')).toBe(`${env.siteUrl.replace(/\/+$/, '')}/en/docs`);
  });
});

describe('route registry', () => {
  it('mapea rutas conocidas a su id', () => {
    expect(routeIdFromPath('/')).toBe('home');
    expect(routeIdFromPath('/en/download')).toBe('download');
    expect(routeIdFromPath('/docs/send-sms')).toBe('docsSendSms');
    expect(routeIdFromPath('/releases/1.0.0')).toBe('releaseDetail');
    expect(routeIdFromPath('/en/releases/1.0.0')).toBe('releaseDetail');
    expect(routeIdFromPath('/no-existe')).toBe('notFound');
  });

  it('mantiene el registro de rutas único y con prerender', () => {
    const paths = routes.map((route) => route.path);
    expect(new Set(paths).size).toBe(paths.length);
    expect(routes.every((route) => route.prerender)).toBe(true);
    expect(routeById('docsWebhooks')?.path).toBe('/docs/webhooks');
  });
});

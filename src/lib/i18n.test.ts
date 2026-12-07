import { describe, expect, it } from 'vitest';
import { resources } from '@/lib/i18n';

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

function leafKeys(value: Json, prefix = ''): string[] {
  if (Array.isArray(value)) return [prefix];
  if (value !== null && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, child]) =>
      leafKeys(child, prefix ? `${prefix}.${key}` : key),
    );
  }
  return [prefix];
}

describe('i18n parity', () => {
  it('expone los mismos namespaces en español e inglés', () => {
    expect(Object.keys(resources.es).sort()).toEqual(Object.keys(resources.en).sort());
  });

  it('mantiene exactamente las mismas claves en ambos idiomas', () => {
    for (const namespace of Object.keys(resources.es) as Array<keyof typeof resources.es>) {
      const esKeys = leafKeys(resources.es[namespace] as Json).sort();
      const enKeys = leafKeys(resources.en[namespace] as Json).sort();
      expect(enKeys, `namespace: ${namespace}`).toEqual(esKeys);
    }
  });

  it('no contiene cadenas vacías fuera de los ejemplos de código', () => {
    const empty: string[] = [];
    const visit = (value: unknown, path: string) => {
      if (typeof value === 'string') {
        const isCodeSample = /\.(lines|examples)(\[|\.)/.test(path);
        if (!isCodeSample && value.trim() === '') empty.push(path);
        return;
      }
      if (Array.isArray(value)) {
        value.forEach((child, index) => visit(child, `${path}[${index}]`));
        return;
      }
      if (value && typeof value === 'object') {
        for (const [key, child] of Object.entries(value)) visit(child, `${path}.${key}`);
      }
    };
    for (const locale of ['es', 'en'] as const) {
      for (const [namespace, bundle] of Object.entries(resources[locale])) {
        visit(bundle, `${locale}.${namespace}`);
      }
    }
    expect(empty).toEqual([]);
  });
});

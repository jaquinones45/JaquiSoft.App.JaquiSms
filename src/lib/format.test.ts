import { describe, expect, it } from 'vitest';
import {
  formatBytes,
  formatDate,
  formatDateTime,
  isValidSha256,
  shortenChecksum,
} from '@/lib/format';

describe('formatBytes', () => {
  it('formatea bytes, KB y MB con separadores locales', () => {
    expect(formatBytes(0, 'es')).toBe('0 B');
    expect(formatBytes(512, 'es')).toBe('512 B');
    expect(formatBytes(1536, 'es')).toBe('1,5 KB');
    expect(formatBytes(12_345_678, 'es')).toBe('11,8 MB');
    expect(formatBytes(12_345_678, 'en')).toBe('11.8 MB');
  });

  it('devuelve un guion para valores inválidos', () => {
    expect(formatBytes(Number.NaN)).toBe('—');
    expect(formatBytes(-1)).toBe('—');
    expect(formatBytes(Number.POSITIVE_INFINITY)).toBe('—');
  });
});

describe('formatDate', () => {
  it('usa UTC para evitar desfases de zona horaria', () => {
    expect(formatDate('2026-12-01T23:30:00Z', 'es')).toContain('1');
    expect(formatDate('2026-12-01T00:00:00Z', 'en')).toBe('December 1, 2026');
  });

  it('devuelve un guion para fechas inválidas', () => {
    expect(formatDate('no-date')).toBe('—');
    expect(formatDateTime('2026-13-40T00:00:00Z')).toBe('—');
  });
});

describe('checksum helpers', () => {
  const sha = 'abcdef0123456789'.repeat(4);

  it('abrevia checksums largos sin perder extremos', () => {
    expect(shortenChecksum(sha)).toBe(`${sha.slice(0, 12)}…${sha.slice(-8)}`);
    expect(shortenChecksum('abc')).toBe('abc');
  });

  it('valida el formato SHA-256', () => {
    expect(isValidSha256(sha)).toBe(true);
    expect(isValidSha256('A'.repeat(64))).toBe(true);
    expect(isValidSha256('a'.repeat(63))).toBe(false);
    expect(isValidSha256('g'.repeat(64))).toBe(false);
  });
});

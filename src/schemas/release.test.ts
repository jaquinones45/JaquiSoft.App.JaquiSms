import { describe, expect, it } from 'vitest';
import {
  createReleaseHistorySchema,
  createReleaseManifestSchema,
  isAllowedDownloadUrl,
  isDownloadable,
} from '@/schemas/release';
import { ALLOWED_HOSTS, createHistory, createRelease } from '@/test/fixtures';

const schema = createReleaseManifestSchema(ALLOWED_HOSTS);
const historySchema = createReleaseHistorySchema(schema);

function issuesOf(input: unknown): string[] {
  const result = schema.safeParse(input);
  return result.success ? [] : result.error.issues.map((issue) => issue.message);
}

describe('ReleaseManifestSchema', () => {
  it('acepta un manifiesto válido y aplica el estado por defecto', () => {
    const parsed = schema.parse(createRelease({ status: undefined }));
    expect(parsed.status).toBe('available');
    expect(parsed.version).toBe('1.0.0');
    expect(parsed.sha256).toHaveLength(64);
  });

  it('rechaza versiones que no son semver', () => {
    expect(issuesOf(createRelease({ version: '1.0' }))).toContain(
      'Version must be semantic (for example 1.0.0).',
    );
  });

  it('rechaza publishedAt que no está en UTC', () => {
    expect(
      issuesOf(createRelease({ publishedAt: '2026-12-01T00:00:00-05:00' })),
    ).toContain('publishedAt must be an ISO UTC timestamp.');
  });

  it('rechaza hosts de descarga no autorizados', () => {
    expect(
      issuesOf(createRelease({ downloadUrl: 'https://evil.example.com/JaquiSMS.apk' })),
    ).toContain('downloadUrl host is not authorized.');
  });

  it('rechaza descargas que no apuntan a un APK', () => {
    expect(
      issuesOf(createRelease({ downloadUrl: 'https://downloads.jaquisoft.com/jaquisms/latest.json' })),
    ).toContain('downloadUrl must point to an .apk file.');
  });

  it('rechaza URLs http aunque el host sea correcto', () => {
    expect(
      issuesOf(createRelease({ downloadUrl: 'http://downloads.jaquisoft.com/JaquiSMS.apk' })),
    ).toContain('downloadUrl host is not authorized.');
  });

  it('rechaza checksums que no son SHA-256', () => {
    expect(issuesOf(createRelease({ sha256: 'abc123' }))).toContain(
      'sha256 must be 64 hexadecimal characters.',
    );
  });

  it('rechaza campos desconocidos', () => {
    const input = { ...createRelease(), extra: true } as unknown;
    expect(issuesOf(input).join(' ')).toMatch(/Unrecognized key/i);
  });

  it('exige al menos una arquitectura y tamaño positivo', () => {
    expect(schema.safeParse(createRelease({ architectures: [] })).success).toBe(false);
    expect(schema.safeParse(createRelease({ sizeBytes: 0 })).success).toBe(false);
    expect(schema.safeParse(createRelease({ minSdk: 20 })).success).toBe(false);
  });

  it('valida el historial completo', () => {
    expect(historySchema.safeParse(createHistory()).success).toBe(true);
    expect(
      historySchema.safeParse({ releases: [createRelease({ version: 'bad' })] }).success,
    ).toBe(false);
  });
});

describe('download helpers', () => {
  it('acepta solo https y hosts permitidos', () => {
    expect(isAllowedDownloadUrl('https://downloads.jaquisoft.com/a.apk', ALLOWED_HOSTS)).toBe(true);
    expect(isAllowedDownloadUrl('https://Downloads.JaquiSoft.com/a.apk', ALLOWED_HOSTS)).toBe(true);
    expect(isAllowedDownloadUrl('https://other.com/a.apk', ALLOWED_HOSTS)).toBe(false);
    expect(isAllowedDownloadUrl('not a url', ALLOWED_HOSTS)).toBe(false);
  });

  it('considera descargable todo menos withdrawn', () => {
    expect(isDownloadable(createRelease())).toBe(true);
    expect(isDownloadable(createRelease({ status: 'deprecated' }))).toBe(true);
    expect(isDownloadable(createRelease({ status: 'withdrawn' }))).toBe(false);
  });
});

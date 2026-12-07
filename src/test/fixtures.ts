import type { ReleaseHistory, ReleaseManifest } from '@/schemas/release';

export const ALLOWED_HOSTS = ['downloads.jaquisoft.com'] as const;

export const fixtureSha256 = 'a'.repeat(64);

export function createRelease(overrides: Partial<ReleaseManifest> = {}): ReleaseManifest {
  return {
    version: '1.0.0',
    versionCode: 1,
    channel: 'stable',
    status: 'available',
    publishedAt: '2026-12-01T00:00:00Z',
    minAndroidVersion: '8.0',
    minSdk: 26,
    sizeBytes: 12_345_678,
    downloadUrl: 'https://downloads.jaquisoft.com/jaquisms/releases/1.0.0/JaquiSMS-1.0.0.apk',
    sha256: fixtureSha256,
    architectures: ['arm64-v8a', 'armeabi-v7a'],
    releaseNotes: {
      es: ['Primera versión firmada de JaquiSMS Gateway.'],
      en: ['First signed release of JaquiSMS Gateway.'],
    },
    ...overrides,
  };
}

export function createHistory(overrides: Partial<ReleaseHistory> = {}): ReleaseHistory {
  return {
    releases: [
      createRelease(),
      createRelease({
        version: '0.9.0',
        versionCode: 9,
        status: 'deprecated',
        publishedAt: '2026-10-01T00:00:00Z',
      }),
    ],
    ...overrides,
  };
}

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

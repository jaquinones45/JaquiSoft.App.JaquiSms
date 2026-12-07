import type { Page } from '@playwright/test';

export type ManifestMode = 'available' | 'unavailable' | 'invalid' | 'server-error' | 'network-error';

export const release = {
  version: '1.0.0',
  versionCode: 1,
  channel: 'stable',
  status: 'available',
  publishedAt: '2026-12-01T00:00:00Z',
  minAndroidVersion: '8.0',
  minSdk: 26,
  sizeBytes: 12_345_678,
  downloadUrl: 'https://downloads.jaquisoft.com/jaquisms/releases/1.0.0/JaquiSMS-1.0.0.apk',
  sha256: 'a'.repeat(64),
  architectures: ['arm64-v8a', 'armeabi-v7a'],
  releaseNotes: {
    es: ['Primera versión firmada de JaquiSMS Gateway.'],
    en: ['First signed release of JaquiSMS Gateway.'],
  },
};

export const olderRelease = {
  ...release,
  version: '0.9.0',
  versionCode: 9,
  status: 'deprecated',
  publishedAt: '2026-10-01T00:00:00Z',
  downloadUrl: 'https://downloads.jaquisoft.com/jaquisms/releases/0.9.0/JaquiSMS-0.9.0.apk',
};

export async function mockManifest(page: Page, mode: ManifestMode): Promise<void> {
  await page.route('https://downloads.jaquisoft.com/**', async (route) => {
    const url = route.request().url();

    if (mode === 'network-error') {
      await route.abort('internetdisconnected');
      return;
    }

    if (mode === 'server-error') {
      await route.fulfill({ status: 500, body: 'Internal Server Error' });
      return;
    }

    if (mode === 'unavailable') {
      await route.fulfill({ status: 404, body: '' });
      return;
    }

    if (mode === 'invalid') {
      await route.fulfill({
        json: { ...release, downloadUrl: 'https://evil.example.com/JaquiSMS.apk', sha256: 'short' },
      });
      return;
    }

    if (url.endsWith('/latest.json')) {
      await route.fulfill({ json: release });
      return;
    }
    if (url.endsWith('/releases.json')) {
      await route.fulfill({ json: { releases: [release, olderRelease] } });
      return;
    }
    await route.fulfill({ status: 404, body: '' });
  });
}

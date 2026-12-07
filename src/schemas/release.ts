import { z } from 'zod';

export const RELEASE_CHANNELS = ['stable', 'beta'] as const;
export const RELEASE_STATUSES = ['available', 'deprecated', 'withdrawn'] as const;
export const RELEASE_ARCHITECTURES = [
  'arm64-v8a',
  'armeabi-v7a',
  'x86',
  'x86_64',
  'universal',
] as const;

export type ReleaseChannel = (typeof RELEASE_CHANNELS)[number];
export type ReleaseStatus = (typeof RELEASE_STATUSES)[number];
export type ReleaseArchitecture = (typeof RELEASE_ARCHITECTURES)[number];

const VERSION_PATTERN = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;
const SHA256_PATTERN = /^[a-f0-9]{64}$/i;
const ISO_UTC_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/;

export interface ReleaseManifest {
  version: string;
  versionCode: number;
  channel: ReleaseChannel;
  status: ReleaseStatus;
  publishedAt: string;
  minAndroidVersion: string;
  minSdk: number;
  sizeBytes: number;
  downloadUrl: string;
  sha256: string;
  architectures: ReleaseArchitecture[];
  releaseNotes: {
    es: string[];
    en: string[];
  };
}

export interface ReleaseHistory {
  releases: ReleaseManifest[];
}

export type ReleaseManifestSchema = ReturnType<typeof createReleaseManifestSchema>;

export function isAllowedDownloadUrl(url: string, allowedHosts: readonly string[]): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && allowedHosts.includes(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

function isApkUrl(url: string): boolean {
  try {
    return new URL(url).pathname.toLowerCase().endsWith('.apk');
  } catch {
    return false;
  }
}

export function createReleaseManifestSchema(allowedHosts: readonly string[]) {
  const hosts = allowedHosts.map((host) => host.toLowerCase());

  return z
    .object({
      version: z
        .string()
        .regex(VERSION_PATTERN, 'Version must be semantic (for example 1.0.0).'),
      versionCode: z.number().int().positive(),
      channel: z.enum(RELEASE_CHANNELS),
      status: z.enum(RELEASE_STATUSES).default('available'),
      publishedAt: z.string().regex(ISO_UTC_PATTERN, 'publishedAt must be an ISO UTC timestamp.'),
      minAndroidVersion: z.string().min(1).max(20),
      minSdk: z.number().int().min(21).max(99),
      sizeBytes: z.number().int().positive(),
      downloadUrl: z
        .string()
        .url('downloadUrl must be a URL.')
        .refine((url) => isAllowedDownloadUrl(url, hosts), {
          message: 'downloadUrl host is not authorized.',
        })
        .refine(isApkUrl, {
          message: 'downloadUrl must point to an .apk file.',
        }),
      sha256: z.string().regex(SHA256_PATTERN, 'sha256 must be 64 hexadecimal characters.'),
      architectures: z.array(z.enum(RELEASE_ARCHITECTURES)).min(1),
      releaseNotes: z.object({
        es: z.array(z.string()),
        en: z.array(z.string()),
      }),
    })
    .strict();
}

export function createReleaseHistorySchema(manifestSchema: ReleaseManifestSchema) {
  return z
    .object({
      releases: z.array(manifestSchema),
    })
    .strict();
}

export function isDownloadable(release: ReleaseManifest): boolean {
  return release.status !== 'withdrawn';
}

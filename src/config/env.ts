import { z } from 'zod';

const EnvSchema = z.object({
  appName: z.string().min(1),
  siteUrl: z.string().url(),
  apiBaseUrl: z.string().url(),
  releaseManifestUrl: z.string().url(),
  releaseHistoryUrl: z.string().url(),
  allowedDownloadHosts: z.array(z.string().min(1)).min(1),
  jaquileadUrl: z.string().url(),
  companyUrl: z.string().url(),
  defaultLocale: z.enum(['es', 'en']),
  analyticsEnabled: z.boolean(),
});

export type Env = z.infer<typeof EnvSchema>;

const defaults: Env = {
  appName: 'JaquiSMS',
  siteUrl: 'https://jaquisms.jaquisoft.com',
  apiBaseUrl: 'https://www.jaquisms.api.jaquisoft.com/api/v1',
  releaseManifestUrl: 'https://downloads.jaquisoft.com/jaquisms/latest.json',
  releaseHistoryUrl: 'https://downloads.jaquisoft.com/jaquisms/releases.json',
  allowedDownloadHosts: ['downloads.jaquisoft.com'],
  jaquileadUrl: 'https://jaquilead.jaquisoft.com',
  companyUrl: 'https://jaquisoft.com',
  defaultLocale: 'es',
  analyticsEnabled: false,
};

function readEnv(): Env {
  const raw = import.meta.env;
  const candidate = {
    appName: raw.VITE_APP_NAME || defaults.appName,
    siteUrl: raw.VITE_APP_URL || defaults.siteUrl,
    apiBaseUrl: raw.VITE_API_BASE_URL || defaults.apiBaseUrl,
    releaseManifestUrl: raw.VITE_RELEASE_MANIFEST_URL || defaults.releaseManifestUrl,
    releaseHistoryUrl: raw.VITE_RELEASE_HISTORY_URL || defaults.releaseHistoryUrl,
    allowedDownloadHosts: (raw.VITE_DOWNLOAD_ALLOWED_HOSTS || defaults.allowedDownloadHosts.join(','))
      .split(',')
      .map((host: string) => host.trim().toLowerCase())
      .filter(Boolean),
    jaquileadUrl: raw.VITE_JAQUILEAD_URL || defaults.jaquileadUrl,
    companyUrl: raw.VITE_COMPANY_URL || defaults.companyUrl,
    defaultLocale: raw.VITE_DEFAULT_LOCALE === 'en' ? 'en' : 'es',
    analyticsEnabled: raw.VITE_ANALYTICS_ENABLED === 'true',
  };

  const parsed = EnvSchema.safeParse(candidate);
  if (!parsed.success) {
    if (import.meta.env.DEV) {
      console.error('Invalid VITE_* configuration', parsed.error.issues);
    }
    return defaults;
  }
  return parsed.data;
}

export const env: Env = readEnv();

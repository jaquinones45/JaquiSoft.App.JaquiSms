import { env } from '@/config/env';

export type AnalyticsEvent =
  | 'landing_view'
  | 'download_page_view'
  | 'apk_download_click'
  | 'download_qr_view'
  | 'documentation_view'
  | 'integration_view'
  | 'release_view';

type AnalyticsProps = Record<string, string | number | boolean>;

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
  }
}

export function track(event: AnalyticsEvent, props: AnalyticsProps = {}): void {
  if (!env.analyticsEnabled) return;
  if (typeof window === 'undefined') return;

  // Only non-identifying, product-level properties are accepted here.
  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push({ event, ...props, timestamp: new Date().toISOString() });
}

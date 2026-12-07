import {
  createReleaseHistorySchema,
  createReleaseManifestSchema,
  type ReleaseHistory,
  type ReleaseManifest,
} from '@/schemas/release';

export type ReleaseErrorCode =
  | 'network'
  | 'http'
  | 'invalid-json'
  | 'invalid-manifest'
  | 'timeout';

export class ReleaseServiceError extends Error {
  readonly code: ReleaseErrorCode;
  readonly status?: number;

  constructor(code: ReleaseErrorCode, message: string, status?: number) {
    super(message);
    this.name = 'ReleaseServiceError';
    this.code = code;
    this.status = status;
  }
}

export type LatestReleaseResult =
  | { kind: 'available'; release: ReleaseManifest }
  | { kind: 'unavailable' };

export interface ReleaseServiceOptions {
  manifestUrl: string;
  historyUrl: string;
  allowedHosts: readonly string[];
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

export interface ReleaseService {
  getLatest(signal?: AbortSignal): Promise<LatestReleaseResult>;
  getHistory(signal?: AbortSignal): Promise<ReleaseHistory>;
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

export function createReleaseService(options: ReleaseServiceOptions): ReleaseService {
  const {
    manifestUrl,
    historyUrl,
    allowedHosts,
    fetchImpl = fetch,
    timeoutMs = 8000,
  } = options;

  const manifestSchema = createReleaseManifestSchema(allowedHosts);
  const historySchema = createReleaseHistorySchema(manifestSchema);

  async function request(url: string, signal?: AbortSignal): Promise<unknown | null> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    const onAbort = () => controller.abort();
    signal?.addEventListener('abort', onAbort);

    try {
      const response = await fetchImpl(url, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
        cache: 'no-cache',
      });

      if (response.status === 404) return null;
      if (!response.ok) {
        throw new ReleaseServiceError('http', `Unexpected HTTP ${response.status}`, response.status);
      }

      try {
        return await response.json();
      } catch {
        throw new ReleaseServiceError('invalid-json', 'Response is not valid JSON');
      }
    } catch (error) {
      if (error instanceof ReleaseServiceError) throw error;
      if (isAbortError(error)) {
        if (signal?.aborted) throw error;
        throw new ReleaseServiceError('timeout', 'The release manifest request timed out');
      }
      throw new ReleaseServiceError('network', 'The release manifest could not be fetched');
    } finally {
      clearTimeout(timeout);
      signal?.removeEventListener('abort', onAbort);
    }
  }

  return {
    async getLatest(signal) {
      const data = await request(manifestUrl, signal);
      if (data === null) return { kind: 'unavailable' };

      const parsed = manifestSchema.safeParse(data);
      if (!parsed.success) {
        throw new ReleaseServiceError(
          'invalid-manifest',
          parsed.error.issues.map((issue) => issue.message).join('; '),
        );
      }
      return { kind: 'available', release: parsed.data };
    },

    async getHistory(signal) {
      const data = await request(historyUrl, signal);
      if (data === null) return { releases: [] };

      const parsed = historySchema.safeParse(data);
      if (!parsed.success) {
        throw new ReleaseServiceError(
          'invalid-manifest',
          parsed.error.issues.map((issue) => issue.message).join('; '),
        );
      }
      return parsed.data;
    },
  };
}

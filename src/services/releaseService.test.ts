import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createReleaseService,
  ReleaseServiceError,
  type ReleaseService,
} from '@/services/releaseService';
import { ALLOWED_HOSTS, createHistory, createRelease, jsonResponse } from '@/test/fixtures';

const MANIFEST_URL = 'https://downloads.jaquisoft.com/jaquisms/latest.json';
const HISTORY_URL = 'https://downloads.jaquisoft.com/jaquisms/releases.json';

function createService(fetchImpl: typeof fetch, timeoutMs?: number): ReleaseService {
  return createReleaseService({
    manifestUrl: MANIFEST_URL,
    historyUrl: HISTORY_URL,
    allowedHosts: ALLOWED_HOSTS,
    fetchImpl,
    timeoutMs,
  });
}

function hangingFetch(): typeof fetch {
  return vi.fn(
    (_input: RequestInfo | URL, init?: RequestInit) =>
      new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          reject(new DOMException('The operation was aborted.', 'AbortError'));
        });
      }),
  ) as unknown as typeof fetch;
}

afterEach(() => {
  vi.useRealTimers();
});

describe('ReleaseService.getLatest', () => {
  it('devuelve la versión disponible validada', async () => {
    const release = createRelease();
    const fetchImpl = vi.fn(async () => jsonResponse(release));
    const service = createService(fetchImpl as unknown as typeof fetch);

    await expect(service.getLatest()).resolves.toEqual({ kind: 'available', release });
    expect(fetchImpl).toHaveBeenCalledWith(
      MANIFEST_URL,
      expect.objectContaining({
        headers: { Accept: 'application/json' },
        cache: 'no-cache',
      }),
    );
  });

  it('interpreta 404 como aplicación no disponible', async () => {
    const service = createService(
      vi.fn(async () => new Response('', { status: 404 })) as unknown as typeof fetch,
    );
    await expect(service.getLatest()).resolves.toEqual({ kind: 'unavailable' });
  });

  it('propaga errores HTTP con su estado', async () => {
    const service = createService(
      vi.fn(async () => new Response('boom', { status: 500 })) as unknown as typeof fetch,
    );

    const error = await service.getLatest().catch((reason: unknown) => reason);
    expect(error).toBeInstanceOf(ReleaseServiceError);
    expect(error).toMatchObject({ code: 'http', status: 500 });
  });

  it('detecta una respuesta que no es JSON', async () => {
    const service = createService(
      vi.fn(async () => new Response('plain text', { status: 200 })) as unknown as typeof fetch,
    );
    await expect(service.getLatest()).rejects.toMatchObject({ code: 'invalid-json' });
  });

  it('rechaza manifiestos que incumplen el contrato', async () => {
    const service = createService(
      vi.fn(async () => jsonResponse(createRelease({ version: '1.0' }))) as unknown as typeof fetch,
    );
    await expect(service.getLatest()).rejects.toMatchObject({ code: 'invalid-manifest' });
  });

  it('clasifica fallos de red', async () => {
    const service = createService(
      vi.fn(async () => {
        throw new TypeError('fetch failed');
      }) as unknown as typeof fetch,
    );
    await expect(service.getLatest()).rejects.toMatchObject({ code: 'network' });
  });

  it('aborta por timeout', async () => {
    vi.useFakeTimers();
    const service = createService(hangingFetch(), 1000);
    const promise = service.getLatest();
    const assertion = expect(promise).rejects.toMatchObject({ code: 'timeout' });
    await vi.advanceTimersByTimeAsync(1000);
    await assertion;
  });

  it('respeta el abort externo sin convertirlo en error de servicio', async () => {
    const controller = new AbortController();
    const service = createService(hangingFetch());
    const promise = service.getLatest(controller.signal);
    controller.abort();
    await expect(promise).rejects.toBeInstanceOf(DOMException);
  });
});

describe('ReleaseService.getHistory', () => {
  it('valida el historial de versiones', async () => {
    const history = createHistory();
    const service = createService(
      vi.fn(async () => jsonResponse(history)) as unknown as typeof fetch,
    );
    await expect(service.getHistory()).resolves.toEqual(history);
  });

  it('devuelve un historial vacío cuando no existe', async () => {
    const service = createService(
      vi.fn(async () => new Response('', { status: 404 })) as unknown as typeof fetch,
    );
    await expect(service.getHistory()).resolves.toEqual({ releases: [] });
  });

  it('rechaza historiales con elementos inválidos', async () => {
    const service = createService(
      vi.fn(async () =>
        jsonResponse({ releases: [createRelease({ sizeBytes: -1 })] }),
      ) as unknown as typeof fetch,
    );
    await expect(service.getHistory()).rejects.toMatchObject({ code: 'invalid-manifest' });
  });
});

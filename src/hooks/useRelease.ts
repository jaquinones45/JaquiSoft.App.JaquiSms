import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { env } from '@/config/env';
import {
  createReleaseService,
  type LatestReleaseResult,
  type ReleaseService,
} from '@/services/releaseService';
import type { ReleaseHistory, ReleaseManifest } from '@/schemas/release';

export function createDefaultReleaseService(): ReleaseService {
  return createReleaseService({
    manifestUrl: env.releaseManifestUrl,
    historyUrl: env.releaseHistoryUrl,
    allowedHosts: env.allowedDownloadHosts,
  });
}

export function useLatestRelease() {
  const service = useMemo(() => createDefaultReleaseService(), []);
  return useQuery<LatestReleaseResult>({
    queryKey: ['releases', 'latest'],
    queryFn: ({ signal }) => service.getLatest(signal),
    staleTime: 5 * 60_000,
    gcTime: 30 * 60_000,
  });
}

export function useReleaseHistory() {
  const service = useMemo(() => createDefaultReleaseService(), []);
  return useQuery<ReleaseHistory>({
    queryKey: ['releases', 'history'],
    queryFn: ({ signal }) => service.getHistory(signal),
    staleTime: 5 * 60_000,
    gcTime: 30 * 60_000,
  });
}

export function useReleaseByVersion(version: string) {
  const history = useReleaseHistory();
  const latest = useLatestRelease();

  const release: ReleaseManifest | undefined = useMemo(() => {
    const candidates: ReleaseManifest[] = [];
    if (history.data) candidates.push(...history.data.releases);
    if (latest.data?.kind === 'available') candidates.push(latest.data.release);
    return candidates.find((candidate) => candidate.version === version);
  }, [history.data, latest.data, version]);

  return {
    release,
    isLoading: history.isLoading || latest.isLoading,
    isError: history.isError && latest.isError,
    error: history.error ?? latest.error,
    refetch: () => {
      void history.refetch();
      void latest.refetch();
    },
  };
}

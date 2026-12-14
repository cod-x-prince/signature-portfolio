import { useCallback, useEffect, useRef, useState } from 'react';

export interface UseSignedMediaUrlOptions {
  /** Only request a signed URL when true (e.g., when modal/card is active). */
  enabled?: boolean;
}

export interface UseSignedMediaUrlResult {
  signedUrl: string | undefined;
  isLoading: boolean;
  error: string | null;
  refresh: () => void;
}

interface MediaTokenResponse {
  url?: string;
  expiresAt?: number;
  error?: string;
}

interface FetchState {
  key: string | null;
  nonce: number;
  url: string | undefined;
  error: string | null;
  settled: boolean;
}

export function toMediaKey(rawPath: string | null | undefined): string | null {
  if (!rawPath) return null;
  const trimmed = rawPath.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/api/media?') || trimmed.startsWith('blob:')) {
    return trimmed;
  }
  return trimmed.replace(/^\/+/, '');
}

/**
 * Fetches a short-lived signed `/api/media?...` playback URL from `/api/media-token`
 * only when the video component mounts or becomes active.
 */
export function useSignedMediaUrl(
  rawMediaPath: string | null | undefined,
  options: UseSignedMediaUrlOptions = {}
): UseSignedMediaUrlResult {
  const { enabled = true } = options;
  const normalizedKey = toMediaKey(rawMediaPath);
  const isAlreadySigned = Boolean(
    normalizedKey &&
      (normalizedKey.startsWith('/api/media?') || normalizedKey.startsWith('blob:'))
  );

  const [refreshNonce, setRefreshNonce] = useState<number>(0);
  const [fetchState, setFetchState] = useState<FetchState>({
    key: null,
    nonce: 0,
    url: undefined,
    error: null,
    settled: false,
  });

  const requestSeqRef = useRef<number>(0);

  const refresh = useCallback(() => {
    setRefreshNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!enabled || !normalizedKey || isAlreadySigned) {
      return;
    }

    const seq = ++requestSeqRef.current;
    const controller = new AbortController();

    fetch(`/api/media-token?file=${encodeURIComponent(normalizedKey)}`, {
      method: 'GET',
      credentials: 'same-origin',
      signal: controller.signal,
    })
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as MediaTokenResponse;
        if (!res.ok || !data.url) {
          throw new Error(data.error || `Failed to obtain signed media token (${res.status})`);
        }
        if (requestSeqRef.current === seq) {
          setFetchState({
            key: normalizedKey,
            nonce: refreshNonce,
            url: data.url,
            error: null,
            settled: true,
          });
        }
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (requestSeqRef.current === seq) {
          setFetchState({
            key: normalizedKey,
            nonce: refreshNonce,
            url: undefined,
            error: err instanceof Error ? err.message : 'Unable to authorize media playback.',
            settled: true,
          });
        }
      });

    return () => {
      controller.abort();
    };
  }, [enabled, normalizedKey, isAlreadySigned, refreshNonce]);

  if (!enabled || !normalizedKey) {
    return {
      signedUrl: undefined,
      isLoading: false,
      error: null,
      refresh,
    };
  }

  if (isAlreadySigned) {
    return {
      signedUrl: normalizedKey,
      isLoading: false,
      error: null,
      refresh,
    };
  }

  const isCurrent =
    fetchState.key === normalizedKey && fetchState.nonce === refreshNonce;

  return {
    signedUrl: isCurrent ? fetchState.url : undefined,
    isLoading: !isCurrent || !fetchState.settled,
    error: isCurrent ? fetchState.error : null,
    refresh,
  };
}

export default useSignedMediaUrl;

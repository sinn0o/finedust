/**
 * 서버 프로세스 메모리 기반 TTL 캐시.
 * Next.js dev/단일 인스턴스 배포를 전제로 하며, PRD 7절의 트래픽 제한(개발계정 일 500건)을
 * 지키기 위해 realtime/trend는 1시간, forecast는 1일 캐시로 사용한다.
 */

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const store = new Map<string, CacheEntry<unknown>>();

export const ONE_HOUR_MS = 60 * 60 * 1000;
export const ONE_DAY_MS = 24 * ONE_HOUR_MS;

/** 캐시에 값이 있으면 반환하고, 없거나 만료됐으면 fetcher를 실행해 채운다. */
export async function cached<T>(
  key: string,
  ttlMs: number,
  fetcher: () => Promise<T>
): Promise<{ value: T; cachedAt: number; fromCache: boolean }> {
  const now = Date.now();
  const hit = store.get(key) as CacheEntry<T> | undefined;
  if (hit && hit.expiresAt > now) {
    return { value: hit.value, cachedAt: hit.expiresAt - ttlMs, fromCache: true };
  }
  const value = await fetcher();
  store.set(key, { value, expiresAt: now + ttlMs });
  return { value, cachedAt: now, fromCache: false };
}

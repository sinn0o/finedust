/**
 * 서버 프로세스 메모리 기반 TTL 캐시.
 * Next.js dev/단일 인스턴스 배포를 전제로 하며, PRD 7절의 트래픽 제한(개발계정 일 500건)을
 * 지키기 위해 realtime/trend는 1시간, forecast는 1일 캐시로 사용한다.
 *
 * 실패도 짧게(ERROR_TTL_MS) 캐시한다 — 에어코리아 API가 다운돼 있을 때 사용자가 페이지를
 * 새로고침할 때마다 17개 시/도 호출(+재시도)이 반복되며 일일 호출 한도를 순식간에 소진하는
 * 것을 막기 위함이다. 동시 요청은 in-flight 프로미스를 공유해 중복 호출도 방지한다.
 */

interface CacheEntry<T> {
  status: "ok" | "error";
  value?: T;
  error?: unknown;
  expiresAt: number;
}

const store = new Map<string, CacheEntry<unknown>>();
const inFlight = new Map<string, Promise<unknown>>();

export const ONE_HOUR_MS = 60 * 60 * 1000;
export const ONE_DAY_MS = 24 * ONE_HOUR_MS;
const ERROR_TTL_MS = 2 * 60 * 1000;

/** 캐시에 값이 있으면 반환하고, 없거나 만료됐으면 fetcher를 실행해 채운다. */
export async function cached<T>(
  key: string,
  ttlMs: number,
  fetcher: () => Promise<T>
): Promise<{ value: T; cachedAt: number; fromCache: boolean }> {
  const now = Date.now();
  const hit = store.get(key) as CacheEntry<T> | undefined;

  if (hit && hit.expiresAt > now) {
    if (hit.status === "error") throw hit.error;
    return { value: hit.value as T, cachedAt: hit.expiresAt - ttlMs, fromCache: true };
  }

  const existing = inFlight.get(key) as Promise<T> | undefined;
  const value = await (existing ?? runAndCache(key, ttlMs, fetcher));

  return { value, cachedAt: Date.now(), fromCache: false };
}

function runAndCache<T>(key: string, ttlMs: number, fetcher: () => Promise<T>): Promise<T> {
  const promise = fetcher()
    .then((value) => {
      store.set(key, { status: "ok", value, expiresAt: Date.now() + ttlMs });
      return value;
    })
    .catch((error: unknown) => {
      store.set(key, { status: "error", error, expiresAt: Date.now() + ERROR_TTL_MS });
      throw error;
    })
    .finally(() => {
      inFlight.delete(key);
    });

  inFlight.set(key, promise);
  return promise;
}

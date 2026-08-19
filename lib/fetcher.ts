/** SWR용 공용 fetcher. API 라우트가 { error } 형태로 502/400을 주면 에러로 던진다. */
export async function fetcher<T>(url: string): Promise<T> {
  const res = await fetch(url);
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json?.error ?? "데이터를 불러오지 못했습니다.");
  }
  return json as T;
}

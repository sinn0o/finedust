import { NextResponse } from "next/server";
import { AirKoreaApiError, getAllSidoRealtimeCached } from "@/lib/airkorea";

/** GET /api/realtime — 전국 17개 시/도 실시간 대기질 (1시간 캐시) */
export async function GET() {
  try {
    const { value, cachedAt } = await getAllSidoRealtimeCached();
    return NextResponse.json({ cities: value.cities, updatedAt: cachedAt });
  } catch (err) {
    const message =
      err instanceof AirKoreaApiError ? err.message : "실시간 대기질 정보를 불러오지 못했습니다.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}

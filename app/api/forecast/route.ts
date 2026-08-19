import { NextResponse } from "next/server";
import { AirKoreaApiError, getTomorrowForecastCached } from "@/lib/airkorea";

/** GET /api/forecast — 내일 시/도별 미세먼지 예보 (1일 캐시) */
export async function GET() {
  try {
    const { value } = await getTomorrowForecastCached();
    return NextResponse.json(value);
  } catch (err) {
    const message = err instanceof AirKoreaApiError ? err.message : "내일 예보를 불러오지 못했습니다.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}

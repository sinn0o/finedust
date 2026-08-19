import { NextRequest, NextResponse } from "next/server";
import { AirKoreaApiError, getAllSidoRealtimeCached, getStationTrendCached } from "@/lib/airkorea";
import { SIDO_BY_ID } from "@/lib/constants";

/** GET /api/trend?sido=<id> — 선택 시/도 대표 측정소의 24시간 PM10/PM2.5 추이 (1시간 캐시) */
export async function GET(req: NextRequest) {
  const sidoId = req.nextUrl.searchParams.get("sido");
  const sido = sidoId ? SIDO_BY_ID[sidoId] : undefined;

  if (!sido) {
    return NextResponse.json({ error: "알 수 없는 시/도입니다." }, { status: 400 });
  }

  try {
    // representativeStation은 실시간 조회 결과에서 재사용 (같은 캐시를 공유)
    const { value: realtime } = await getAllSidoRealtimeCached();
    const stationName = realtime.representativeStations[sido.id];
    if (!stationName) {
      return NextResponse.json(
        { error: `${sido.name}의 유효한 측정소를 찾지 못했습니다.` },
        { status: 502 }
      );
    }

    const { value: points } = await getStationTrendCached(stationName);
    return NextResponse.json({ sidoId: sido.id, stationName, points });
  } catch (err) {
    const message =
      err instanceof AirKoreaApiError ? err.message : "24시간 추이 정보를 불러오지 못했습니다.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}

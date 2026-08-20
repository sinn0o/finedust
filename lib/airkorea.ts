import "server-only";

import type {
  AirKoreaResponse,
  CityAirQuality,
  CityForecast,
  CtprvnRltmMesureItem,
  Grade,
  MinuDustFrcstItem,
  MsrstnRltmMesureItem,
  TrendPoint,
} from "@/types/airkorea";
import { cached, ONE_DAY_MS, ONE_HOUR_MS } from "./cache";
import { FORECAST_REGION_TO_SIDO_ID, SIDO_LIST } from "./constants";
import { gradeFromPm10, gradeFromPm25, parseNumeric, worseGrade } from "./grade";

const BASE_URL = "https://apis.data.go.kr/B552584/ArpltnInforInqireSvc";

/** 이 API 프록시/파싱 과정에서 발생한 에러 (라우트 핸들러가 사용자용 메시지로 변환) */
export class AirKoreaApiError extends Error {}

/**
 * 에어코리아 API는 정상 파라미터로도 "SERVICETIMEOUT_ERROR"(연결실패) 형태의
 * 비-JSON-body 에러를 종종 반환한다. 짧은 재시도로 완화한다.
 */
async function airkoreaGet<TItem>(
  operation: string,
  params: Record<string, string>
): Promise<TItem[]> {
  const serviceKey = process.env.AIRKOREA_SERVICE_KEY;
  if (!serviceKey) {
    throw new AirKoreaApiError("AIRKOREA_SERVICE_KEY가 설정되지 않았습니다 (.env.local 확인).");
  }

  // serviceKey는 공공데이터포털의 "인코딩(Encoding)" 키(이미 URL percent-encoding된 값)를
  // 그대로 사용한다. URLSearchParams에 넣으면 %가 다시 인코딩(%25...)되어 키가 깨지므로
  // 반드시 쿼리 문자열에 직접 붙이고, 나머지 파라미터만 URLSearchParams로 인코딩한다.
  const search = new URLSearchParams({
    returnType: "json",
    ...params,
  });
  const url = `${BASE_URL}/${operation}?serviceKey=${serviceKey}&${search.toString()}`;

  // 에어코리아 게이트웨이가 SERVICETIMEOUT_ERROR를 종종 반환하는 것으로 확인되어
  // 재시도로 흡수하되, 시/도당 재시도가 많으면(17개 시/도 × N회) 실패 시 일일 호출
  // 한도(LIMITED_NUMBER_OF_SERVICE_REQUESTS_EXCEEDS_ERROR)를 순식간에 소진하므로
  // 과하지 않게 제한한다. 실패 자체도 lib/cache.ts에서 짧게 캐시해 재요청 폭주를 막는다.
  const maxAttempts = 3;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fetch(url, { cache: "no-store" });
      const json = (await res.json()) as
        | AirKoreaResponse<TItem>
        | { OpenAPI_ServiceResponse: { cmmMsgHeader: { errMsg: string } } };

      if ("response" in json) {
        const { header, body } = json.response;
        if (header.resultCode !== "00") {
          throw new AirKoreaApiError(`${operation} 실패: ${header.resultMsg} (${header.resultCode})`);
        }
        return body?.items ?? [];
      }

      // OpenAPI 공통 에러 포맷 (SERVICETIMEOUT_ERROR 등) → 재시도
      lastError = new AirKoreaApiError(
        `${operation} 응답 오류: ${json.OpenAPI_ServiceResponse.cmmMsgHeader.errMsg}`
      );
    } catch (err) {
      lastError = err;
    }

    if (attempt < maxAttempts) {
      await new Promise((resolve) => setTimeout(resolve, 500 * attempt));
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new AirKoreaApiError(`${operation} 호출에 실패했습니다.`);
}

/** 시/도 하나에 속한 모든 측정소의 실시간 원본 데이터 */
export async function fetchSidoStations(apiSidoName: string): Promise<CtprvnRltmMesureItem[]> {
  return airkoreaGet<CtprvnRltmMesureItem>("getCtprvnRltmMesureDnsty", {
    sidoName: apiSidoName,
    numOfRows: "200",
    pageNo: "1",
    ver: "1.3",
  });
}

/** 측정소 목록 → 시/도 대표값(유효 측정소 평균) + 24시간 추이 조회용 대표 측정소명 */
export function summarizeSidoStations(
  sidoId: string,
  sidoName: string,
  stations: CtprvnRltmMesureItem[]
): { air: CityAirQuality; representativeStation: string | null } {
  const valid = stations.filter((s) => parseNumeric(s.pm10Value) !== null || parseNumeric(s.pm25Value) !== null);

  const pm10Values = valid.map((s) => parseNumeric(s.pm10Value)).filter((v): v is number => v !== null);
  const pm25Values = valid.map((s) => parseNumeric(s.pm25Value)).filter((v): v is number => v !== null);

  const avgPm10 = average(pm10Values);
  const avgPm25 = average(pm25Values);

  const pm10Grade = gradeFromPm10(avgPm10);
  const pm25Grade = gradeFromPm25(avgPm25);

  const latestDataTime = valid
    .map((s) => s.dataTime)
    .filter((t): t is string => !!t)
    .sort()
    .at(-1) ?? null;

  const representativeStation = valid[0]?.stationName ?? stations[0]?.stationName ?? null;

  return {
    air: {
      sidoId,
      sidoName,
      stationName: representativeStation ?? "-",
      dataTime: latestDataTime,
      pm10Value: avgPm10,
      pm25Value: avgPm25,
      pm10Grade,
      pm25Grade,
      grade: worseGrade(pm10Grade, pm25Grade),
    },
    representativeStation,
  };
}

/** 동시 실행 개수를 제한하며 배열을 매핑한다 (에어코리아 게이트웨이 과부하 방지) */
async function mapWithConcurrency<TInput, TOutput>(
  items: TInput[],
  concurrency: number,
  mapper: (item: TInput) => Promise<TOutput>
): Promise<TOutput[]> {
  const results: TOutput[] = new Array(items.length);
  let nextIndex = 0;

  async function worker() {
    while (nextIndex < items.length) {
      const current = nextIndex++;
      results[current] = await mapper(items[current]);
    }
  }

  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, worker));
  return results;
}

function average(values: number[]): number | null {
  if (values.length === 0) return null;
  const sum = values.reduce((acc, v) => acc + v, 0);
  return Math.round((sum / values.length) * 10) / 10;
}

/** 전국 17개 시/도 실시간 대기질 (시/도별로 개별 호출 — sidoName='전국'은 전남/광주가
 *  "전남광주"로 합쳐져 내려오는 API 특이사항이 있어 사용하지 않는다) */
export async function fetchAllSidoRealtime(): Promise<{
  cities: CityAirQuality[];
  representativeStations: Record<string, string | null>;
}> {
  const results = await Promise.all(
    SIDO_LIST.map(async (sido) => {
      const stations = await fetchSidoStations(sido.apiSidoName);
      return { sido, ...summarizeSidoStations(sido.id, sido.name, stations) };
    })
  );

  return {
    cities: results.map((r) => r.air),
    representativeStations: Object.fromEntries(results.map((r) => [r.sido.id, r.representativeStation])),
  };
}

/** 측정소 하나의 최근 24시간 PM10/PM2.5 추이 (오래된 → 최신 순으로 정렬해 반환) */
export async function fetchStationTrend(stationName: string): Promise<TrendPoint[]> {
  const items = await airkoreaGet<MsrstnRltmMesureItem>("getMsrstnAcctoRltmMesureDnsty", {
    stationName,
    dataTerm: "DAILY",
    numOfRows: "24",
    pageNo: "1",
    ver: "1.3",
  });

  return items
    .filter((item) => item.dataTime)
    .map((item) => ({
      dataTime: item.dataTime,
      pm10Value: parseNumeric(item.pm10Value),
      pm25Value: parseNumeric(item.pm25Value),
    }))
    .sort((a, b) => a.dataTime.localeCompare(b.dataTime));
}

/**
 * 내일자 시/도별 미세먼지 예보. informData가 내일 날짜(KST)인 PM10/PM25 항목 중
 * 가장 최근에 발표된 것을 사용해 informGrade 텍스트를 시/도 단위로 분해한다.
 */
export async function fetchTomorrowForecast(): Promise<{
  cities: CityForecast[];
  informOverall: string | null;
}> {
  const today = new Date();
  const searchDate = formatDate(today);
  const tomorrow = formatDate(new Date(today.getTime() + 24 * 60 * 60 * 1000));

  const items = await airkoreaGet<MinuDustFrcstItem>("getMinuDustFrcstDspth", {
    searchDate,
    numOfRows: "100",
    pageNo: "1",
    ver: "1.1",
  });

  const forTomorrow = items.filter(
    (item) => item.informData === tomorrow && (item.informCode === "PM10" || item.informCode === "PM25")
  );

  const latestByCode = new Map<string, MinuDustFrcstItem>();
  for (const item of forTomorrow) {
    const prev = latestByCode.get(item.informCode);
    if (!prev || item.dataTime.localeCompare(prev.dataTime) > 0) {
      latestByCode.set(item.informCode, item);
    }
  }

  const pm10Item = latestByCode.get("PM10") ?? null;
  const pm25Item = latestByCode.get("PM25") ?? null;

  const pm10BySido = parseInformGrade(pm10Item?.informGrade);
  const pm25BySido = parseInformGrade(pm25Item?.informGrade);

  const cities: CityForecast[] = SIDO_LIST.map((sido) => {
    const pm10Grade = pm10BySido.get(sido.id) ?? null;
    const pm25Grade = pm25BySido.get(sido.id) ?? null;
    return {
      sidoId: sido.id,
      sidoName: sido.name,
      pm10Grade,
      pm25Grade,
      grade: worseGrade(pm10Grade, pm25Grade),
      informData: tomorrow,
      informOverall: pm25Item?.informOverall ?? pm10Item?.informOverall ?? null,
    };
  });

  return { cities, informOverall: pm25Item?.informOverall ?? pm10Item?.informOverall ?? null };
}

/** "서울 : 좋음,인천 : 좋음,경기북부 : 좋음,..." → sidoId별 Grade */
function parseInformGrade(informGrade: string | undefined): Map<string, Grade> {
  const result = new Map<string, Grade>();
  if (!informGrade) return result;

  const KOREAN_GRADE_TO_CODE: Record<string, Grade> = {
    좋음: "good",
    보통: "moderate",
    나쁨: "bad",
    "매우나쁨": "veryBad",
  };

  for (const part of informGrade.split(",")) {
    const [regionRaw, gradeRaw] = part.split(":").map((s) => s.trim());
    if (!regionRaw || !gradeRaw) continue;
    const sidoId = FORECAST_REGION_TO_SIDO_ID[regionRaw];
    const grade = KOREAN_GRADE_TO_CODE[gradeRaw];
    if (!sidoId || !grade) continue;
    const existing = result.get(sidoId);
    result.set(sidoId, existing ? (worseGrade(existing, grade) as Grade) : grade);
  }

  return result;
}

function formatDate(date: Date): string {
  const kst = new Date(date.getTime() + 9 * 60 * 60 * 1000);
  return kst.toISOString().slice(0, 10);
}

// ---------------------------------------------------------------------------
// 캐싱된 조회 함수 (API 라우트가 직접 호출). PRD 7절 트래픽 제한 대응:
// 실시간/추이는 1시간, 예보는 1일 TTL.
// ---------------------------------------------------------------------------

/** 시/도 하나의 측정소 목록 (1시간 캐시). /api/realtime과 /api/trend가 캐시를 공유한다. */
export function getSidoStationsCached(sido: { id: string; apiSidoName: string }) {
  return cached(`sido-stations:${sido.id}`, ONE_HOUR_MS, () => fetchSidoStations(sido.apiSidoName));
}

/** 전국 17개 시/도 실시간 대기질 (1시간 캐시) */
export async function getAllSidoRealtimeCached() {
  return cached("all-sido-realtime", ONE_HOUR_MS, async () => {
    // 에어코리아 서버는 동시 연결이 많으면 SERVICETIMEOUT_ERROR를 자주 반환하므로
    // 17개 시/도를 한 번에 병렬 호출하지 않고 소규모 배치로 나눠 호출한다.
    const results = await mapWithConcurrency(SIDO_LIST, 4, async (sido) => {
      const { value: stations } = await getSidoStationsCached(sido);
      return { sido, ...summarizeSidoStations(sido.id, sido.name, stations) };
    });
    return {
      cities: results.map((r) => r.air),
      representativeStations: Object.fromEntries(
        results.map((r) => [r.sido.id, r.representativeStation])
      ) as Record<string, string | null>,
    };
  });
}

/** 측정소 하나의 24시간 추이 (1시간 캐시) */
export function getStationTrendCached(stationName: string) {
  return cached(`trend:${stationName}`, ONE_HOUR_MS, () => fetchStationTrend(stationName));
}

/** 내일 예보 (1일 캐시) */
export function getTomorrowForecastCached() {
  return cached("tomorrow-forecast", ONE_DAY_MS, () => fetchTomorrowForecast());
}

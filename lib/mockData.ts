import type { CityAirQuality, CityForecast, TrendPoint } from "@/types/airkorea";
import { SIDO_LIST } from "./constants";
import { gradeFromPm10, gradeFromPm25, worseGrade } from "./grade";

/**
 * 에어코리아 API 키 미설정/호출 실패 시에도 화면(특히 지도)이 비어 보이지 않도록 쓰는
 * 가상(mock) 데이터. 실제 관측값이 아니며, 시/도 id를 시드로 써서 새로고침해도
 * 같은 시/도는 항상 같은 값을 보여준다(랜덤하게 매번 바뀌면 오해를 줄 수 있어서).
 */

function seededRandom(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (Math.imul(h, 31) + seed.charCodeAt(i)) >>> 0;
  }
  return (h % 1000) / 1000;
}

function formatDataTime(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:00`;
}

/** 전국 17개 시/도 가상 실시간 대기질 (지도/랭킹/요약 배너용) */
export function getMockCities(): CityAirQuality[] {
  const now = new Date();
  return SIDO_LIST.map((sido) => {
    const r = seededRandom(sido.id);
    const pm10Value = Math.round(12 + r * 138); // 12~150 사이 분포
    const pm25Value = Math.round(pm10Value * 0.55);
    const pm10Grade = gradeFromPm10(pm10Value);
    const pm25Grade = gradeFromPm25(pm25Value);

    return {
      sidoId: sido.id,
      sidoName: sido.name,
      stationName: "예시 측정소",
      dataTime: formatDataTime(now),
      pm10Value,
      pm25Value,
      pm10Grade,
      pm25Grade,
      grade: worseGrade(pm10Grade, pm25Grade),
    } satisfies CityAirQuality;
  });
}

/** 시/도 하나의 가상 내일 예보 */
export function getMockForecast(): { cities: CityForecast[]; informOverall: string | null } {
  const cities = getMockCities().map((c) => ({
    sidoId: c.sidoId,
    sidoName: c.sidoName,
    pm10Grade: c.pm10Grade,
    pm25Grade: c.pm25Grade,
    grade: c.grade,
    informData: null,
    informOverall: null,
  } satisfies CityForecast));

  return { cities, informOverall: "예시 데이터입니다 (실제 예보 아님)." };
}

/** 시/도 하나의 가상 24시간 추이 */
export function getMockTrend(sidoId: string): TrendPoint[] {
  const base = 20 + seededRandom(sidoId) * 90;
  const now = new Date();

  return Array.from({ length: 24 }, (_, i) => {
    const hourOffset = 23 - i;
    const time = new Date(now.getTime() - hourOffset * 60 * 60 * 1000);
    const wave = Math.sin((i + seededRandom(sidoId + i) * 2) / 3) * 15;
    const pm10Value = Math.max(5, Math.round(base + wave));

    return {
      dataTime: formatDataTime(time),
      pm10Value,
      pm25Value: Math.max(3, Math.round(pm10Value * 0.55)),
    } satisfies TrendPoint;
  });
}

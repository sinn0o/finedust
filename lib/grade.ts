import type { AirKoreaGradeCode, CityAirQuality, Grade } from "@/types/airkorea";
import { GRADE_ORDER, PM10_THRESHOLDS, PM25_THRESHOLDS } from "./constants";

/** 에어코리아 등급 코드(1~4) → 내부 Grade */
export function gradeFromCode(code: AirKoreaGradeCode | string | null | undefined): Grade | null {
  switch (code) {
    case "1":
      return "good";
    case "2":
      return "moderate";
    case "3":
      return "bad";
    case "4":
      return "veryBad";
    default:
      return null;
  }
}

/** PM10 농도(㎍/㎥) → 내부 Grade (PRD 9절 기준) */
export function gradeFromPm10(value: number | null): Grade | null {
  if (value === null || Number.isNaN(value)) return null;
  if (value <= PM10_THRESHOLDS.good) return "good";
  if (value <= PM10_THRESHOLDS.moderate) return "moderate";
  if (value <= PM10_THRESHOLDS.bad) return "bad";
  return "veryBad";
}

/** PM2.5 농도(㎍/㎥) → 내부 Grade (PRD 9절 기준) */
export function gradeFromPm25(value: number | null): Grade | null {
  if (value === null || Number.isNaN(value)) return null;
  if (value <= PM25_THRESHOLDS.good) return "good";
  if (value <= PM25_THRESHOLDS.moderate) return "moderate";
  if (value <= PM25_THRESHOLDS.bad) return "bad";
  return "veryBad";
}

/** 두 등급 중 더 나쁜 쪽을 반환 (null은 무시) */
export function worseGrade(a: Grade | null, b: Grade | null): Grade | null {
  if (!a) return b;
  if (!b) return a;
  return GRADE_ORDER.indexOf(a) >= GRADE_ORDER.indexOf(b) ? a : b;
}

/** 좋음→나쁨 순 정렬 비교 함수 (등급 우선, 동일 등급이면 PM10 낮은 순). 정보 없는 도시는 맨 뒤로. */
export function compareCitiesByGrade(a: CityAirQuality, b: CityAirQuality): number {
  const gradeA = a.grade ? GRADE_ORDER.indexOf(a.grade) : Infinity;
  const gradeB = b.grade ? GRADE_ORDER.indexOf(b.grade) : Infinity;
  if (gradeA !== gradeB) return gradeA - gradeB;

  const pm10A = a.pm10Value ?? Infinity;
  const pm10B = b.pm10Value ?? Infinity;
  return pm10A - pm10B;
}

/** "-", "" 등 결측 표기를 걸러내며 문자열을 숫자로 변환 */
export function parseNumeric(raw: string | null | undefined): number | null {
  if (raw === null || raw === undefined) return null;
  const trimmed = raw.trim();
  if (trimmed === "" || trimmed === "-") return null;
  const n = Number(trimmed);
  return Number.isNaN(n) ? null : n;
}

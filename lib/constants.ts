import type { Grade } from "@/types/airkorea";

/** 17개 시/도 메타데이터. id는 @svg-maps/south-korea의 location id와 일치시킨다. */
export interface SidoMeta {
  /** @svg-maps/south-korea location id (지도 클릭 이벤트와 매칭) */
  id: string;
  /** 화면에 표시할 한글 시/도명 */
  name: string;
  /** 에어코리아 API의 sidoName 파라미터 값 */
  apiSidoName: string;
}

// 24시간 추이용 대표 측정소는 하드코딩하지 않는다. getCtprvnRltmMesureDnsty로
// 이미 시/도별 측정소 목록(+실시간값)을 받아오므로, 그중 값이 있는 첫 측정소를
// 그때그때 골라 getMsrstnAcctoRltmMesureDnsty에 넘긴다 (lib/airkorea.ts 참고).
// sidoName='전국'으로 조회하면 전남/광주가 "전남광주"로 합쳐져 내려오는 API 특이사항이
// 있어(실제 키로 확인됨), 반드시 17개 시/도를 각각 sidoName으로 조회한다.
export const SIDO_LIST: SidoMeta[] = [
  { id: "seoul", name: "서울", apiSidoName: "서울" },
  { id: "busan", name: "부산", apiSidoName: "부산" },
  { id: "daegu", name: "대구", apiSidoName: "대구" },
  { id: "incheon", name: "인천", apiSidoName: "인천" },
  { id: "gwangju", name: "광주", apiSidoName: "광주" },
  { id: "daejeon", name: "대전", apiSidoName: "대전" },
  { id: "ulsan", name: "울산", apiSidoName: "울산" },
  { id: "sejong", name: "세종", apiSidoName: "세종" },
  { id: "gyeonggi", name: "경기", apiSidoName: "경기" },
  { id: "gangwon", name: "강원", apiSidoName: "강원" },
  { id: "north-chungcheong", name: "충북", apiSidoName: "충북" },
  { id: "south-chungcheong", name: "충남", apiSidoName: "충남" },
  { id: "north-jeolla", name: "전북", apiSidoName: "전북" },
  { id: "south-jeolla", name: "전남", apiSidoName: "전남" },
  { id: "north-gyeongsang", name: "경북", apiSidoName: "경북" },
  { id: "south-gyeongsang", name: "경남", apiSidoName: "경남" },
  { id: "jeju", name: "제주", apiSidoName: "제주" },
];

export const SIDO_BY_ID: Record<string, SidoMeta> = Object.fromEntries(
  SIDO_LIST.map((s) => [s.id, s])
);

/**
 * getMinuDustFrcstDspth의 informGrade는 시/도가 아닌 예보 권역 단위 텍스트로 내려온다
 * (실제 키로 확인한 형식: "서울 : 좋음,제주 : 좋음,...,영동 : 좋음,영서 : 좋음,경기남부 : 좋음,경기북부 : 좋음,인천 : 좋음").
 * 강원은 "영동"/"영서"로, 경기는 "경기남부"/"경기북부"로 갈려서 내려오므로
 * 같은 sido id로 합치고 두 권역의 등급이 다르면 더 나쁜 쪽을 채택한다.
 */
export const FORECAST_REGION_TO_SIDO_ID: Record<string, string> = {
  서울: "seoul",
  인천: "incheon",
  경기북부: "gyeonggi",
  경기남부: "gyeonggi",
  경기: "gyeonggi",
  영동: "gangwon",
  영서: "gangwon",
  강원: "gangwon",
  대전: "daejeon",
  세종: "sejong",
  충북: "north-chungcheong",
  충남: "south-chungcheong",
  광주: "gwangju",
  전북: "north-jeolla",
  전남: "south-jeolla",
  부산: "busan",
  대구: "daegu",
  울산: "ulsan",
  경북: "north-gyeongsang",
  경남: "south-gyeongsang",
  제주: "jeju",
};

/** PRD 9절 등급 기준 (㎍/㎥) */
export const PM10_THRESHOLDS = { good: 30, moderate: 80, bad: 150 } as const;
export const PM25_THRESHOLDS = { good: 15, moderate: 35, bad: 75 } as const;

export const GRADE_ORDER: Grade[] = ["good", "moderate", "bad", "veryBad"];

export const GRADE_LABEL: Record<Grade, string> = {
  good: "좋음",
  moderate: "보통",
  bad: "나쁨",
  veryBad: "매우나쁨",
};

/** 등급별 색상 (지도/칩/뱃지 공용) */
export const GRADE_COLOR: Record<Grade, string> = {
  good: "#3b82f6", // 파랑
  moderate: "#22c55e", // 초록
  bad: "#f97316", // 주황
  veryBad: "#ef4444", // 빨강
};

/** 등급별 행동 요령 (PRD 6절 #4) */
export const GRADE_GUIDE: Record<Grade, string[]> = {
  good: ["외부 활동에 특별한 제약이 없습니다.", "환기를 통해 실내 공기질을 관리하세요."],
  moderate: [
    "민감군은 장시간·무리한 실외 활동을 줄이는 것이 좋습니다.",
    "일반인은 평소대로 활동해도 무방합니다.",
  ],
  bad: [
    "노약자·어린이·호흡기 질환자는 실외 활동을 자제하세요.",
    "외출 시 보건용 마스크(KF80 이상) 착용을 권장합니다.",
    "실내 환기는 짧게, 공기청정기 사용을 고려하세요.",
  ],
  veryBad: [
    "민감군은 실외 활동을 중단하고, 일반인도 장시간 실외 활동을 자제하세요.",
    "외출 시 보건용 마스크(KF94 이상) 착용을 권장합니다.",
    "환기를 자제하고 실내 공기질을 관리하세요.",
  ],
};

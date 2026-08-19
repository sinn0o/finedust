/**
 * 공공데이터포털 - 한국환경공단_에어코리아_대기오염정보 조회 서비스
 * 공통 응답 규격 및 각 상세기능별 item 타입 정의.
 *
 * 참고: 필드명은 공개된 기술문서/실사용 사례 기준으로 작성했으며,
 * 실제 서비스키로 최초 호출 시 응답을 확인해 필요하면 보정한다.
 */

/** 공공데이터포털 공통 응답 래퍼 */
export interface AirKoreaResponse<T> {
  response: {
    header: {
      resultCode: string;
      resultMsg: string;
    };
    body: {
      totalCount: number;
      items: T[];
      pageNo: number;
      numOfRows: number;
    };
  };
}

/** 대기질 등급 (1: 좋음, 2: 보통, 3: 나쁨, 4: 매우나쁨) */
export type AirKoreaGradeCode = "1" | "2" | "3" | "4";

/** getCtprvnRltmMesureDnsty (시도별 실시간 측정정보 조회) item */
export interface CtprvnRltmMesureItem {
  sidoName: string;
  stationName: string;
  dataTime: string;
  pm10Value: string;
  pm10Value24: string;
  pm25Value: string;
  pm25Value24: string;
  khaiValue: string;
  khaiGrade: AirKoreaGradeCode | "";
  pm10Grade: AirKoreaGradeCode | "";
  pm25Grade: AirKoreaGradeCode | "";
  o3Value: string;
  no2Value: string;
  coValue: string;
  so2Value: string;
}

/** getMsrstnAcctoRltmMesureDnsty (측정소별 실시간 측정정보 조회) item — 24시간 추이용 */
export interface MsrstnRltmMesureItem {
  stationName: string;
  dataTime: string;
  pm10Value: string;
  pm10Value24: string;
  pm25Value: string;
  pm25Value24: string;
  khaiValue: string;
  khaiGrade: AirKoreaGradeCode | "";
  pm10Grade: AirKoreaGradeCode | "";
  pm25Grade: AirKoreaGradeCode | "";
}

/** getMinuDustFrcstDspth (대기질 예보통보 조회) item */
export interface MinuDustFrcstItem {
  dataTime: string;
  informCode: "PM10" | "PM25";
  informData: string;
  /** "서울 : 보통,인천 : 보통,경기북부 : 보통,..." 형태의 권역별 등급 텍스트 */
  informGrade: string;
  informCause: string;
  informOverall: string;
  informResult: string;
  actionKnack: string;
}

/** 우리 서비스 내부에서 쓰는 정규화된 등급 */
export type Grade = "good" | "moderate" | "bad" | "veryBad";

/** 시/도 하나의 실시간 대기질 정보 (정규화됨) */
export interface CityAirQuality {
  sidoId: string;
  sidoName: string;
  stationName: string;
  dataTime: string | null;
  pm10Value: number | null;
  pm25Value: number | null;
  pm10Grade: Grade | null;
  pm25Grade: Grade | null;
  /** pm10Grade / pm25Grade 중 더 나쁜 등급 */
  grade: Grade | null;
}

/** 시/도 하나의 24시간 추이 포인트 */
export interface TrendPoint {
  dataTime: string;
  pm10Value: number | null;
  pm25Value: number | null;
}

/** 시/도 하나의 내일 예보 */
export interface CityForecast {
  sidoId: string;
  sidoName: string;
  pm10Grade: Grade | null;
  pm25Grade: Grade | null;
  grade: Grade | null;
  informData: string | null;
  informOverall: string | null;
}

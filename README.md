# 대한민국 도시별 미세먼지 정보 서비스

전국 17개 시/도의 실시간 미세먼지(PM10)·초미세먼지(PM2.5) 농도와 등급, 건강 권고사항을 지도와 랭킹으로 확인하는 웹 서비스입니다. 자세한 기획은 [`finedust_PRD.md`](./finedust_PRD.md)를 참고하세요.

## 기술 스택

- Next.js (App Router) + TypeScript
- Tailwind CSS
- recharts (24시간 추이 그래프)
- `@svg-maps/south-korea` (시/도 SVG 지도)
- SWR (클라이언트 데이터 페칭 · 자동 새로고침)
- 데이터 출처: 공공데이터포털 [한국환경공단_에어코리아_대기오염정보 조회 서비스](https://www.data.go.kr/tcs/dss/selectApiDataDetailView.do?publicDataPk=15073861)

## 시작하기

1. 공공데이터포털에서 발급받은 **일반 인증키(Decoding)** 값을 `.env.local`에 넣습니다.

   ```bash
   cp .env.local.example .env.local
   # .env.local의 AIRKOREA_SERVICE_KEY= 뒤에 키를 붙여넣기
   ```

2. 의존성 설치 후 개발 서버 실행

   ```bash
   npm install
   npm run dev
   ```

3. [http://localhost:3000](http://localhost:3000) 접속

## 구조

```
app/
  page.tsx            # Dashboard 컴포넌트 렌더
  api/
    realtime/          # 시/도별 실시간 대기질 (1시간 캐시)
    trend/              # 선택 시/도의 24시간 PM10/PM2.5 추이 (1시간 캐시)
    forecast/           # 내일 시/도별 미세먼지 예보 (1일 캐시)
components/            # 지도, 칩 리스트, 상세 패널, 랭킹, 예보, 추이 차트 등 UI
lib/
  airkorea.ts           # 에어코리아 API 클라이언트 (재시도 + 캐싱)
  constants.ts           # 17개 시/도 메타데이터, 등급/색상/행동요령 기준
  grade.ts                # PM10/PM2.5 → 등급 변환, 정렬
  cache.ts                 # 서버 메모리 TTL 캐시
types/airkorea.ts       # 에어코리아 API 응답 타입
```

## 참고 사항

- 에어코리아 게이트웨이가 `SERVICETIMEOUT_ERROR`를 종종 반환하는 것으로 확인되어, API 클라이언트에 재시도(최대 5회) 로직이 포함되어 있습니다. 최초 캐시 워밍 시 응답이 다소 느릴 수 있습니다.
- 개발계정 기준 API 트래픽이 제한적이므로(일 500건), 서버 메모리 캐시(실시간·추이 1시간 / 예보 1일)를 반드시 거쳐 호출합니다.

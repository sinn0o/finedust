"use client";

import { useMemo, useState } from "react";
import useSWR from "swr";
import { KoreaMap } from "./KoreaMap";
import { CityChipList } from "./CityChipList";
import { RankingTable } from "./RankingTable";
import { CityDetailPanel } from "./CityDetailPanel";
import { SummaryBanner } from "./SummaryBanner";
import { fetcher } from "@/lib/fetcher";
import { compareCitiesByGrade } from "@/lib/grade";
import { getMockCities } from "@/lib/mockData";
import type { CityAirQuality } from "@/types/airkorea";

interface RealtimeResponse {
  cities: CityAirQuality[];
  updatedAt: number;
}

type Tab = "map" | "ranking";

const AUTO_REFRESH_MS = 60 * 60 * 1000; // 1시간 — 서버 캐시 TTL과 동일 주기로 재검증

export function Dashboard() {
  const [selectedSidoId, setSelectedSidoId] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("map");

  const { data, error, isLoading, isValidating, mutate } = useSWR<RealtimeResponse>(
    "/api/realtime",
    fetcher,
    { refreshInterval: AUTO_REFRESH_MS, revalidateOnFocus: false }
  );

  // 실시간 데이터를 못 불러와도(서비스키 미설정, 게이트웨이 오류 등) 지도가 비어 보이지
  // 않도록 가상(mock) 데이터로 대체한다. 로딩 중일 때는 표시하지 않는다.
  const usingMockData = !isLoading && !!error;
  const cities = useMemo(() => {
    if (data?.cities) return data.cities;
    if (usingMockData) return getMockCities();
    return [];
  }, [data, usingMockData]);

  const citiesById = useMemo(
    () => Object.fromEntries(cities.map((c) => [c.sidoId, c])) as Record<string, CityAirQuality | undefined>,
    [cities]
  );

  const effectiveSidoId = useMemo(() => {
    if (selectedSidoId) return selectedSidoId;
    if (cities.length === 0) return null;
    return [...cities].sort(compareCitiesByGrade).at(-1)?.sidoId ?? cities[0].sidoId;
  }, [selectedSidoId, cities]);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-5 p-4 sm:p-6">
      <SummaryBanner
        cities={cities}
        updatedAt={data?.updatedAt ?? null}
        isRefreshing={isValidating}
        onRefresh={() => mutate()}
        onSelect={setSelectedSidoId}
      />

      {isLoading && (
        <div className="space-y-3">
          <div className="h-72 animate-pulse rounded-xl bg-gray-100 dark:bg-gray-800" />
          <p className="text-center text-sm text-gray-400">
            실시간 대기질 정보를 불러오는 중입니다. 공공데이터포털 응답이 느릴 경우 다소 시간이
            걸릴 수 있어요.
          </p>
        </div>
      )}

      {usingMockData && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
          실시간 대기질 정보를 불러오지 못해 예시(가상) 데이터를 표시하고 있습니다: {error.message}
          <button type="button" onClick={() => mutate()} className="ml-2 underline">
            다시 시도
          </button>
        </div>
      )}

      {!isLoading && (
        <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
          <div className="space-y-4">
            <div
              className="inline-flex rounded-lg border border-gray-200 p-1 dark:border-gray-800"
              role="tablist"
              aria-label="보기 전환"
            >
              <TabButton active={tab === "map"} onClick={() => setTab("map")}>
                지도
              </TabButton>
              <TabButton active={tab === "ranking"} onClick={() => setTab("ranking")}>
                전국 랭킹
              </TabButton>
            </div>

            {tab === "map" ? (
              <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900 sm:p-6">
                <KoreaMap
                  citiesById={citiesById}
                  selectedSidoId={effectiveSidoId}
                  onSelect={setSelectedSidoId}
                />
                <CityChipList
                  citiesById={citiesById}
                  selectedSidoId={effectiveSidoId}
                  onSelect={setSelectedSidoId}
                />
              </div>
            ) : (
              <RankingTable cities={cities} selectedSidoId={effectiveSidoId} onSelect={setSelectedSidoId} />
            )}
          </div>

          {effectiveSidoId && (
            <CityDetailPanel city={citiesById[effectiveSidoId]} sidoId={effectiveSidoId} />
          )}
        </div>
      )}
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
        active
          ? "bg-gray-900 text-white dark:bg-white dark:text-gray-900"
          : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
      }`}
    >
      {children}
    </button>
  );
}

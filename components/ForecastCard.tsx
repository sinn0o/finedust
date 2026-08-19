"use client";

import useSWR from "swr";
import { GradeBadge } from "./GradeBadge";
import { fetcher } from "@/lib/fetcher";
import { getMockForecast } from "@/lib/mockData";
import type { CityForecast } from "@/types/airkorea";

interface ForecastResponse {
  cities: CityForecast[];
  informOverall: string | null;
}

export function ForecastCard({ sidoId }: { sidoId: string }) {
  const { data, error, isLoading } = useSWR<ForecastResponse>("/api/forecast", fetcher, {
    revalidateOnFocus: false,
  });

  if (isLoading) {
    return <div className="h-20 animate-pulse rounded-lg bg-gray-100 dark:bg-gray-800" />;
  }

  // 실제 예보를 못 불러와도 가상 데이터로 대체해 카드가 비어 보이지 않게 한다.
  const resolved = data ?? (error ? getMockForecast() : null);
  const usingMockData = !data && !!error;

  if (!resolved) {
    return (
      <p className="text-sm text-gray-500 dark:text-gray-400">
        내일 예보를 불러오지 못했습니다.
      </p>
    );
  }

  const forecast = resolved.cities.find((c) => c.sidoId === sidoId);

  return (
    <div>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-50">
          내일 예보{usingMockData && <span className="ml-1 font-normal text-amber-600 dark:text-amber-400">(예시)</span>}
        </h3>
        <GradeBadge grade={forecast?.grade ?? null} size="sm" />
      </div>
      {resolved.informOverall && (
        <p className="mt-1.5 text-sm text-gray-600 dark:text-gray-300">{resolved.informOverall}</p>
      )}
    </div>
  );
}

"use client";

import useSWR from "swr";
import { GradeBadge } from "./GradeBadge";
import { fetcher } from "@/lib/fetcher";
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

  if (error || !data) {
    return (
      <p className="text-sm text-gray-500 dark:text-gray-400">
        내일 예보를 불러오지 못했습니다. {error?.message}
      </p>
    );
  }

  const forecast = data.cities.find((c) => c.sidoId === sidoId);

  return (
    <div>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-50">내일 예보</h3>
        <GradeBadge grade={forecast?.grade ?? null} size="sm" />
      </div>
      {data.informOverall && (
        <p className="mt-1.5 text-sm text-gray-600 dark:text-gray-300">{data.informOverall}</p>
      )}
    </div>
  );
}

"use client";

import { GradeBadge } from "./GradeBadge";
import { compareCitiesByGrade } from "@/lib/grade";
import { formatUpdatedAt, formatValue } from "@/lib/format";
import type { CityAirQuality } from "@/types/airkorea";

interface SummaryBannerProps {
  cities: CityAirQuality[];
  updatedAt: number | null;
  isRefreshing: boolean;
  onRefresh: () => void;
  onSelect: (sidoId: string) => void;
}

export function SummaryBanner({ cities, updatedAt, isRefreshing, onRefresh, onSelect }: SummaryBannerProps) {
  const withData = cities.filter((c) => c.pm10Value !== null);
  const avgPm10 = average(withData.map((c) => c.pm10Value as number));
  const avgPm25 = average(withData.map((c) => c.pm25Value as number));

  const sorted = [...withData].sort(compareCitiesByGrade);
  const best = sorted[0];
  const worst = sorted.at(-1);

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-50 sm:text-2xl">
            대한민국 도시별 미세먼지 정보
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            지도 또는 리스트에서 시/도를 선택해 실시간 대기질을 확인하세요.
          </p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="shrink-0 rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
        >
          {isRefreshing ? "새로고침 중…" : "새로고침"}
        </button>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="전국 평균 PM10" value={formatValue(avgPm10)} />
        <Stat label="전국 평균 PM2.5" value={formatValue(avgPm25)} />
        <CityStat label="최고 (가장 좋음)" city={best} onSelect={onSelect} />
        <CityStat label="최악 (가장 나쁨)" city={worst} onSelect={onSelect} />
      </dl>

      {updatedAt && (
        <p className="mt-4 text-xs text-gray-400 dark:text-gray-500">{formatUpdatedAt(updatedAt)}</p>
      )}
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-800/60">
      <dt className="text-xs text-gray-500 dark:text-gray-400">{label}</dt>
      <dd className="mt-1 text-lg font-semibold text-gray-900 dark:text-gray-50">{value}</dd>
    </div>
  );
}

function CityStat({
  label,
  city,
  onSelect,
}: {
  label: string;
  city: CityAirQuality | undefined;
  onSelect: (sidoId: string) => void;
}) {
  return (
    <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-800/60">
      <dt className="text-xs text-gray-500 dark:text-gray-400">{label}</dt>
      <dd className="mt-1">
        {city ? (
          <button
            type="button"
            onClick={() => onSelect(city.sidoId)}
            className="flex items-center gap-1.5 text-left"
          >
            <span className="text-lg font-semibold text-gray-900 dark:text-gray-50">{city.sidoName}</span>
            <GradeBadge grade={city.grade} size="sm" />
          </button>
        ) : (
          <span className="text-lg font-semibold text-gray-400">-</span>
        )}
      </dd>
    </div>
  );
}

function average(values: number[]): number | null {
  if (values.length === 0) return null;
  return Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10;
}

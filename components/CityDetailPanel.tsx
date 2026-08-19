import { GradeBadge } from "./GradeBadge";
import { GradeGuide } from "./GradeGuide";
import { ForecastCard } from "./ForecastCard";
import { TrendChart } from "./TrendChart";
import { formatDataTime, formatValue } from "@/lib/format";
import type { CityAirQuality } from "@/types/airkorea";

export function CityDetailPanel({ city, sidoId }: { city: CityAirQuality | undefined; sidoId: string }) {
  return (
    <section className="space-y-5 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900 sm:p-6">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-gray-50">
            {city?.sidoName ?? "-"}
          </h2>
          <p className="text-xs text-gray-400">
            {city?.stationName && city.stationName !== "-" ? `${city.stationName} 측정소 · ` : ""}
            {formatDataTime(city?.dataTime ?? null)} 측정
          </p>
        </div>
        <GradeBadge grade={city?.grade ?? null} />
      </header>

      <div className="grid grid-cols-2 gap-3">
        <ValueCard label="PM10 (미세먼지)" value={formatValue(city?.pm10Value ?? null)} grade={city?.pm10Grade ?? null} />
        <ValueCard label="PM2.5 (초미세먼지)" value={formatValue(city?.pm25Value ?? null)} grade={city?.pm25Grade ?? null} />
      </div>

      <GradeGuide grade={city?.grade ?? null} />

      <div className="border-t border-gray-100 pt-4 dark:border-gray-800">
        <ForecastCard sidoId={sidoId} />
      </div>

      <div className="border-t border-gray-100 pt-4 dark:border-gray-800">
        <TrendChart sidoId={sidoId} />
      </div>
    </section>
  );
}

function ValueCard({ label, value, grade }: { label: string; value: string; grade: CityAirQuality["pm10Grade"] }) {
  return (
    <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-800/60">
      <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
      <div className="mt-1 flex items-center justify-between gap-2">
        <span className="text-xl font-semibold text-gray-900 dark:text-gray-50">{value}</span>
        <GradeBadge grade={grade} size="sm" />
      </div>
    </div>
  );
}

"use client";

import { GradeBadge } from "./GradeBadge";
import { compareCitiesByGrade } from "@/lib/grade";
import { formatValue } from "@/lib/format";
import type { CityAirQuality } from "@/types/airkorea";

interface RankingTableProps {
  cities: CityAirQuality[];
  selectedSidoId: string | null;
  onSelect: (sidoId: string) => void;
}

export function RankingTable({ cities, selectedSidoId, onSelect }: RankingTableProps) {
  const sorted = [...cities].sort(compareCitiesByGrade);

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">
      <table className="w-full min-w-[420px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50 text-left text-gray-500 dark:border-gray-800 dark:bg-gray-800/60 dark:text-gray-400">
            <th className="px-3 py-2 font-medium">순위</th>
            <th className="px-3 py-2 font-medium">시/도</th>
            <th className="px-3 py-2 font-medium">PM10</th>
            <th className="px-3 py-2 font-medium">PM2.5</th>
            <th className="px-3 py-2 font-medium">등급</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((city, index) => {
            const isBest = index === 0;
            const isWorst = index === sorted.length - 1;
            const isSelected = city.sidoId === selectedSidoId;
            return (
              <tr
                key={city.sidoId}
                onClick={() => onSelect(city.sidoId)}
                className={`cursor-pointer border-b border-gray-100 last:border-0 transition-colors dark:border-gray-800/60 ${
                  isSelected
                    ? "bg-blue-50 dark:bg-blue-950/40"
                    : "hover:bg-gray-50 dark:hover:bg-gray-800/40"
                }`}
              >
                <td className="px-3 py-2 text-gray-500 dark:text-gray-400">
                  {index + 1}
                  {isBest && <span className="ml-1 text-blue-600 dark:text-blue-400">최고</span>}
                  {isWorst && <span className="ml-1 text-red-600 dark:text-red-400">최악</span>}
                </td>
                <td className="px-3 py-2 font-medium text-gray-900 dark:text-gray-50">{city.sidoName}</td>
                <td className="px-3 py-2 text-gray-700 dark:text-gray-300">{formatValue(city.pm10Value)}</td>
                <td className="px-3 py-2 text-gray-700 dark:text-gray-300">{formatValue(city.pm25Value)}</td>
                <td className="px-3 py-2">
                  <GradeBadge grade={city.grade} size="sm" />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

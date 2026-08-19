"use client";

import { GRADE_COLOR, SIDO_LIST } from "@/lib/constants";
import type { CityAirQuality } from "@/types/airkorea";

interface CityChipListProps {
  citiesById: Record<string, CityAirQuality | undefined>;
  selectedSidoId: string | null;
  onSelect: (sidoId: string) => void;
}

export function CityChipList({ citiesById, selectedSidoId, onSelect }: CityChipListProps) {
  return (
    <div className="flex flex-wrap gap-2" role="listbox" aria-label="시/도 선택">
      {SIDO_LIST.map((sido) => {
        const city = citiesById[sido.id];
        const color = city?.grade ? GRADE_COLOR[city.grade] : "#d1d5db";
        const isSelected = sido.id === selectedSidoId;
        return (
          <button
            key={sido.id}
            type="button"
            role="option"
            aria-selected={isSelected}
            onClick={() => onSelect(sido.id)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors ${
              isSelected
                ? "border-gray-900 bg-gray-900 text-white dark:border-white dark:bg-white dark:text-gray-900"
                : "border-gray-300 bg-white text-gray-700 hover:border-gray-400 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
            }`}
          >
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: color }}
              aria-hidden
            />
            {sido.name}
          </button>
        );
      })}
    </div>
  );
}

"use client";

import southKoreaRaw from "@svg-maps/south-korea";
import { GRADE_COLOR } from "@/lib/constants";
import type { CityAirQuality } from "@/types/airkorea";

// @svg-maps/south-korea의 타입 선언이 존재하지 않는 내부 패키지를 참조하고 있어
// (svg-maps__common), 여기서는 실제로 필요한 모양만 별도로 선언해 안전하게 캐스팅한다.
interface SvgMapLocation {
  id: string;
  name: string;
  path: string;
}
interface SvgMapData {
  label: string;
  viewBox: string;
  locations: SvgMapLocation[];
}
const southKorea = southKoreaRaw as unknown as SvgMapData;

interface KoreaMapProps {
  citiesById: Record<string, CityAirQuality | undefined>;
  selectedSidoId: string | null;
  onSelect: (sidoId: string) => void;
}

export function KoreaMap({ citiesById, selectedSidoId, onSelect }: KoreaMapProps) {
  return (
    <svg
      viewBox={southKorea.viewBox}
      role="img"
      aria-label="대한민국 시/도별 미세먼지 지도"
      className="h-auto w-full max-w-md mx-auto"
    >
      {southKorea.locations.map((location) => {
        const city = citiesById[location.id];
        const fill = city?.grade ? GRADE_COLOR[city.grade] : "#d1d5db";
        const isSelected = location.id === selectedSidoId;
        return (
          <path
            key={location.id}
            d={location.path}
            fill={fill}
            stroke={isSelected ? "#111827" : "#ffffff"}
            strokeWidth={isSelected ? 2.5 : 1}
            className="cursor-pointer transition-opacity hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            tabIndex={0}
            role="button"
            aria-label={`${location.name} 선택`}
            aria-pressed={isSelected}
            onClick={() => onSelect(location.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelect(location.id);
              }
            }}
          >
            <title>{city?.sidoName ?? location.name}</title>
          </path>
        );
      })}
    </svg>
  );
}

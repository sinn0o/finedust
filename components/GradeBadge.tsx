import { GRADE_COLOR, GRADE_LABEL } from "@/lib/constants";
import type { Grade } from "@/types/airkorea";

export function GradeBadge({ grade, size = "md" }: { grade: Grade | null; size?: "sm" | "md" }) {
  const label = grade ? GRADE_LABEL[grade] : "정보 없음";
  const color = grade ? GRADE_COLOR[grade] : "#9ca3af";
  const padding = size === "sm" ? "px-1.5 py-0.5 text-xs" : "px-2.5 py-1 text-sm";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-medium text-white ${padding}`}
      style={{ backgroundColor: color }}
    >
      {label}
    </span>
  );
}

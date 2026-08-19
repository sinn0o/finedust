import { GRADE_GUIDE, GRADE_LABEL } from "@/lib/constants";
import type { Grade } from "@/types/airkorea";

export function GradeGuide({ grade }: { grade: Grade | null }) {
  if (!grade) {
    return <p className="text-sm text-gray-500 dark:text-gray-400">행동 요령 정보가 없습니다.</p>;
  }

  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-50">
        {GRADE_LABEL[grade]} 등급 행동 요령
      </h3>
      <ul className="mt-2 space-y-1.5">
        {GRADE_GUIDE[grade].map((tip) => (
          <li key={tip} className="flex gap-2 text-sm text-gray-600 dark:text-gray-300">
            <span aria-hidden className="text-gray-400">
              •
            </span>
            {tip}
          </li>
        ))}
      </ul>
    </div>
  );
}

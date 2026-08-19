/** "2026-08-19 11:00" (에어코리아 dataTime, KST) → "오늘 11:00" 형태로 표시 */
export function formatDataTime(dataTime: string | null): string {
  if (!dataTime) return "-";
  const [datePart, timePart] = dataTime.split(" ");
  if (!timePart) return dataTime;

  const today = formatKstDate(new Date());
  return datePart === today ? `오늘 ${timePart}` : `${datePart} ${timePart}`;
}

/** epoch ms → "HH:MM 기준" (KST) */
export function formatUpdatedAt(epochMs: number): string {
  const formatter = new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return `${formatter.format(new Date(epochMs))} 기준`;
}

function formatKstDate(date: Date): string {
  const kst = new Date(date.getTime() + 9 * 60 * 60 * 1000);
  return kst.toISOString().slice(0, 10);
}

export function formatValue(value: number | null, unit = "㎍/㎥"): string {
  return value === null ? "-" : `${value} ${unit}`;
}

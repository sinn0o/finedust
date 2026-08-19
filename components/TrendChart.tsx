"use client";

import useSWR from "swr";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { fetcher } from "@/lib/fetcher";
import { getMockTrend } from "@/lib/mockData";
import type { TrendPoint } from "@/types/airkorea";

interface TrendResponse {
  sidoId: string;
  stationName: string;
  points: TrendPoint[];
}

export function TrendChart({ sidoId }: { sidoId: string }) {
  const { data, error, isLoading } = useSWR<TrendResponse>(`/api/trend?sido=${sidoId}`, fetcher, {
    revalidateOnFocus: false,
  });

  if (isLoading) {
    return <div className="h-64 animate-pulse rounded-lg bg-gray-100 dark:bg-gray-800" />;
  }

  // 실제 추이를 못 불러와도 가상 데이터로 대체해 차트가 비어 보이지 않게 한다.
  const usingMockData = (!data || data.points.length === 0) && !!error;
  const points = data && data.points.length > 0 ? data.points : usingMockData ? getMockTrend(sidoId) : [];
  const stationName = data?.stationName ?? "예시 측정소";

  if (points.length === 0) {
    return (
      <p className="text-sm text-gray-500 dark:text-gray-400">
        24시간 추이 정보를 불러오지 못했습니다.
      </p>
    );
  }

  const chartData = points.map((p) => ({
    time: p.dataTime.slice(11, 16),
    PM10: p.pm10Value,
    "PM2.5": p.pm25Value,
  }));

  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-50">
        24시간 추이 <span className="font-normal text-gray-400">· {stationName} 측정소</span>
        {usingMockData && <span className="ml-1 font-normal text-amber-600 dark:text-amber-400">(예시)</span>}
      </h3>
      <div className="mt-2 h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
            <XAxis dataKey="time" tick={{ fontSize: 12 }} interval="preserveStartEnd" />
            <YAxis tick={{ fontSize: 12 }} width={40} />
            <Tooltip
              contentStyle={{ fontSize: 12, borderRadius: 8 }}
              formatter={(value) => `${value} ㎍/㎥`}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Line type="monotone" dataKey="PM10" stroke="#3b82f6" dot={false} strokeWidth={2} />
            <Line type="monotone" dataKey="PM2.5" stroke="#ef4444" dot={false} strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

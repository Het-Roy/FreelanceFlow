"use client";

import { ProjectStatusPoint } from "../types";

export interface StatusChartProps {
  data: ProjectStatusPoint[];
}

export function StatusChart({ data }: StatusChartProps) {
  const total = data.reduce((sum, item) => sum + item.count, 0);

  if (total === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-xs text-neutral-400">
        No project data to display
      </div>
    );
  }

  return (
    <div className="space-y-3 pt-2">
      {data.map((item) => {
        const percentage = Math.round((item.count / total) * 100) || 0;
        return (
          <div key={item.status} className="space-y-1">
            <div className="flex justify-between text-xs text-neutral-800">
              <span className="font-medium">{item.status}</span>
              <span className="font-mono text-neutral-500">
                {item.count} ({percentage}%)
              </span>
            </div>
            <div className="w-full h-2 bg-neutral-100 overflow-hidden">
              <div
                className="h-full bg-neutral-900 transition-all duration-300"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}


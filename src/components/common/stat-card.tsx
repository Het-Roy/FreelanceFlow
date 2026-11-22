import React from "react";

export interface StatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  className?: string;
}

export function StatCard({
  label,
  value,
  subtext,
  className = "",
}: StatCardProps) {
  return (
    <div
      className={`border border-neutral-200 bg-white p-4 flex flex-col justify-between ${className}`}
    >
      <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
        {label}
      </span>
      <div className="my-2">
        <span className="text-2xl font-bold tracking-tight text-neutral-900">
          {value}
        </span>
      </div>
      {subtext && <span className="text-xs text-neutral-500">{subtext}</span>}
    </div>
  );
}


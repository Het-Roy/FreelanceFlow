"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { RevenueTrendPoint } from "../types";
import { formatCurrency } from "@/lib/utils/formatters";

export interface RevenueChartProps {
  data: RevenueTrendPoint[];
}

export function RevenueChart({ data }: RevenueChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-xs text-neutral-400">
        No payment history available
      </div>
    );
  }

  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <XAxis
            dataKey="month"
            stroke="#737373"
            fontSize={11}
            tickLine={false}
            axisLine={{ stroke: "#e5e5e5" }}
          />
          <YAxis
            stroke="#737373"
            fontSize={11}
            tickLine={false}
            axisLine={{ stroke: "#e5e5e5" }}
            tickFormatter={(val) => `₹${val >= 1000 ? `${Math.round(val / 1000)}k` : val}`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#171717",
              borderColor: "#171717",
              borderRadius: "0px",
              color: "#ffffff",
              fontSize: "12px",
            }}
            formatter={(value: unknown) => [
              formatCurrency(Number(value) || 0),
              "Collected Revenue",
            ]}
          />
          <Bar
            dataKey="revenue"
            fill="#171717"
            radius={[0, 0, 0, 0]}
            maxBarSize={48}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}


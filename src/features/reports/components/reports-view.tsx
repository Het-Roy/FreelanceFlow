"use client";

import { useState } from "react";
import { ReportsData } from "../types";
import { RevenueChart } from "./revenue-chart";
import { StatusChart } from "./status-chart";
import { StatCard } from "@/components/common/stat-card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils/formatters";

export interface ReportsViewProps {
  data: ReportsData;
}

export function ReportsView({ data }: ReportsViewProps) {
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const filteredFinancials = data.projectFinancials.filter((item) => {
    if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
    return true;
  });

  return (
    <div className="space-y-8">
      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          label="Total Revenue"
          value={formatCurrency(data.stats.totalRevenue)}
          subtext="From settled successful payments"
        />
        <StatCard
          label="Outstanding Balance"
          value={formatCurrency(data.stats.outstandingBalance)}
          subtext="Pending across active projects"
        />
        <StatCard
          label="Task Completion"
          value={`${data.taskCompletionRate}%`}
          subtext="Overall milestone completion rate"
        />
        <StatCard
          label="Active Projects"
          value={data.stats.activeProjects}
          subtext={`Out of ${data.stats.totalProjects} total projects`}
        />
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-7 border border-neutral-200 bg-white p-5">
          <div className="flex items-center justify-between mb-4 border-b border-neutral-100 pb-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Monthly Revenue Trend (Last 6 Months)
            </h3>
            <span className="text-[11px] font-mono text-neutral-400">INR / Gross</span>
          </div>
          <RevenueChart data={data.revenueTrends} />
        </div>

        <div className="md:col-span-5 border border-neutral-200 bg-white p-5">
          <div className="mb-4 border-b border-neutral-100 pb-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Project Status Distribution
            </h3>
          </div>
          <StatusChart data={data.statusDistribution} />
        </div>
      </div>

      {/* Project-Wise Financial Ledger */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            Project Financial Breakdown
          </h3>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-8 px-2 text-xs border border-neutral-300 bg-white focus:outline-none"
          >
            <option value="ALL">All Project Statuses</option>
            <option value="Planning">Planning</option>
            <option value="In Progress">In Progress</option>
            <option value="On Hold">On Hold</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <div className="border border-neutral-200 divide-y divide-neutral-200 bg-white">
          <div className="grid grid-cols-12 px-4 py-2.5 bg-neutral-50 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
            <div className="col-span-4">Project & Client</div>
            <div className="col-span-2">Status</div>
            <div className="col-span-2 text-right">Budget</div>
            <div className="col-span-2 text-right">Received</div>
            <div className="col-span-2 text-right">Outstanding</div>
          </div>

          {filteredFinancials.length === 0 ? (
            <div className="p-6 text-center text-xs text-neutral-400">
              No projects found for the selected status filter.
            </div>
          ) : (
            filteredFinancials.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-12 px-4 py-3 items-center text-xs text-neutral-900"
              >
                <div className="col-span-4 pr-2">
                  <div className="font-semibold text-neutral-900">{item.title}</div>
                  <div className="text-[11px] text-neutral-500">{item.clientName}</div>
                </div>

                <div className="col-span-2">
                  <Badge variant="outline">{item.status}</Badge>
                </div>

                <div className="col-span-2 text-right font-mono text-neutral-700">
                  {formatCurrency(item.budget)}
                </div>

                <div className="col-span-2 text-right font-mono font-medium text-neutral-900">
                  {formatCurrency(item.received)}
                </div>

                <div className="col-span-2 text-right font-mono text-neutral-800">
                  {formatCurrency(item.balance)}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Upcoming Deadlines Table */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
          Upcoming Schedule & Deadlines (Next 30 Days)
        </h3>

        {data.upcomingDeadlines.length === 0 ? (
          <div className="border border-neutral-200 p-6 text-center text-xs text-neutral-400 bg-white">
            No upcoming deadlines scheduled in the next 30 days.
          </div>
        ) : (
          <div className="border border-neutral-200 divide-y divide-neutral-200 bg-white">
            <div className="grid grid-cols-12 px-4 py-2.5 bg-neutral-50 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
              <div className="col-span-5">Milestone / Item</div>
              <div className="col-span-3">Associated Scope</div>
              <div className="col-span-2">Type</div>
              <div className="col-span-2 text-right">Target Date</div>
            </div>

            {data.upcomingDeadlines.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-12 px-4 py-3 items-center text-xs text-neutral-900"
              >
                <div className="col-span-5 pr-2 font-medium">
                  {item.title}
                </div>

                <div className="col-span-3 text-neutral-500 text-[11px]">
                  {item.associatedTitle || "—"}
                </div>

                <div className="col-span-2">
                  <Badge variant="subtle">{item.type}</Badge>
                </div>

                <div className="col-span-2 text-right font-mono text-[11px] text-neutral-700">
                  {formatDate(item.deadline)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}


"use client";

import Link from "next/link";
import { ReportsData } from "../types";
import { StatCard } from "@/components/common/stat-card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils/formatters";
import {
  Users,
  Briefcase,
  CheckSquare,
  FileCheck,
  CreditCard,
  BarChart3,
  ArrowUpRight,
  AlertCircle,
} from "lucide-react";

export interface DashboardOverviewProps {
  data: ReportsData;
}

const quickModules = [
  {
    title: "Clients",
    description: "Manage client directory and records",
    href: "/clients",
    icon: Users,
  },
  {
    title: "Projects",
    description: "Track deliverables, milestones, budgets",
    href: "/projects",
    icon: Briefcase,
  },
  {
    title: "Tasks & Milestones",
    description: "Organize kanban items and schedules",
    href: "/tasks",
    icon: CheckSquare,
  },
  {
    title: "Deliverables",
    description: "Handoff assets, proofs, and approvals",
    href: "/deliverables",
    icon: FileCheck,
  },
  {
    title: "Payments",
    description: "Record retainers, advances, invoices",
    href: "/payments",
    icon: CreditCard,
  },
  {
    title: "Business Reports",
    description: "Revenue trends, cashflow, balances",
    href: "/reports",
    icon: BarChart3,
  },
];

export function DashboardOverview({ data }: DashboardOverviewProps) {
  const stats = data.stats;

  return (
    <div className="space-y-8">
      {/* KPI Stats Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          label="Collected Revenue"
          value={formatCurrency(stats.totalRevenue)}
          subtext="Settled successful payments"
        />
        <StatCard
          label="Outstanding Balance"
          value={formatCurrency(stats.outstandingBalance)}
          subtext="Unpaid across active projects"
        />
        <StatCard
          label="Active Projects"
          value={stats.activeProjects}
          subtext={`${stats.completedProjects} projects completed`}
        />
        <StatCard
          label="Clients"
          value={stats.totalClients}
          subtext="Registered client accounts"
        />
      </div>

      {/* Alert Notices: Overdue or Pending if any */}
      {(stats.overdueTasksCount > 0 || stats.pendingDeliverablesCount > 0) && (
        <div className="border border-neutral-200 bg-neutral-50 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-neutral-800" />
            <span className="font-semibold text-neutral-900">
              Action Items Requiring Attention:
            </span>
            <span className="text-neutral-600">
              {stats.overdueTasksCount} overdue tasks · {stats.pendingDeliverablesCount} pending deliverables
            </span>
          </div>
          <div className="flex gap-2">
            {stats.overdueTasksCount > 0 && (
              <Link href="/tasks" className="underline text-neutral-900 font-medium">
                Review Tasks →
              </Link>
            )}
            {stats.pendingDeliverablesCount > 0 && (
              <Link href="/deliverables" className="underline text-neutral-900 font-medium ml-2">
                Review Deliverables →
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Quick Access Grid */}
      <div>
        <div className="mb-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            Workspace Modules
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {quickModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.href}
                href={mod.href}
                className="border border-neutral-200 bg-white p-4 hover:border-neutral-900 transition-colors group flex items-start justify-between"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Icon className="w-4 h-4 text-neutral-700" />
                    <h3 className="font-semibold text-xs text-neutral-900">
                      {mod.title}
                    </h3>
                  </div>
                  <p className="text-[11px] text-neutral-500 leading-relaxed">
                    {mod.description}
                  </p>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-neutral-400 group-hover:text-neutral-900 transition-colors" />
              </Link>
            );
          })}
        </div>
      </div>

      {/* Two columns: Upcoming Deadlines & Recent Projects */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Upcoming Deadlines */}
        <div className="border border-neutral-200 bg-white p-5">
          <div className="flex items-center justify-between border-b border-neutral-100 pb-3 mb-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Upcoming Deadlines (Next 30 Days)
            </h3>
            <span className="text-[11px] font-mono text-neutral-400">
              {data.upcomingDeadlines.length} scheduled
            </span>
          </div>

          {data.upcomingDeadlines.length === 0 ? (
            <p className="text-xs text-neutral-400 py-6 text-center">
              No upcoming project or task deadlines.
            </p>
          ) : (
            <div className="divide-y divide-neutral-100">
              {data.upcomingDeadlines.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="py-2.5 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-medium text-neutral-900">{item.title}</div>
                    <div className="text-[11px] text-neutral-500">
                      {item.associatedTitle || "—"}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-[11px] text-neutral-600 block">
                      {formatDate(item.deadline)}
                    </span>
                    <Badge variant="subtle" className="text-[9px] mt-0.5">
                      {item.type}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Project Financial Summary */}
        <div className="border border-neutral-200 bg-white p-5">
          <div className="flex items-center justify-between border-b border-neutral-100 pb-3 mb-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Project Balances
            </h3>
            <Link
              href="/reports"
              className="text-[11px] text-neutral-500 hover:text-neutral-900 underline"
            >
              Full Report →
            </Link>
          </div>

          {data.projectFinancials.length === 0 ? (
            <p className="text-xs text-neutral-400 py-6 text-center">
              No project records registered yet.
            </p>
          ) : (
            <div className="divide-y divide-neutral-100">
              {data.projectFinancials.slice(0, 5).map((proj) => (
                <div
                  key={proj.id}
                  className="py-2.5 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-medium text-neutral-900">{proj.title}</div>
                    <div className="text-[11px] text-neutral-500">{proj.clientName}</div>
                  </div>
                  <div className="text-right">
                    <span className="font-mono font-medium text-neutral-900 block">
                      {formatCurrency(proj.balance)}
                    </span>
                    <span className="text-[10px] text-neutral-400">
                      of {formatCurrency(proj.budget)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


import { ReportsService } from "@/features/reports/service";
import { DashboardOverview } from "@/features/reports/components/dashboard-overview";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let reportsData;
  try {
    reportsData = await ReportsService.getReportsData();
  } catch (error) {
    console.error("Database connection/query error on HomePage:", error);
    reportsData = {
      stats: {
        totalClients: 0,
        totalProjects: 0,
        activeProjects: 0,
        completedProjects: 0,
        totalRevenue: 0,
        outstandingBalance: 0,
        upcomingDeadlinesCount: 0,
        overdueTasksCount: 0,
        pendingDeliverablesCount: 0,
      },
      revenueTrends: [],
      statusDistribution: [],
      projectFinancials: [],
      upcomingDeadlines: [],
      taskCompletionRate: 0,
    };
  }

  return (
    <section className="space-y-6">
      <div className="page-heading">
        <p className="eyebrow">OVERVIEW</p>
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900 mt-1">
          Freelance Dashboard
        </h1>
        <p className="text-xs text-neutral-500 mt-0.5">
          Real-time performance indicators, active projects, deliverables, and cashflow.
        </p>
      </div>

      <DashboardOverview data={reportsData} />
    </section>
  );
}

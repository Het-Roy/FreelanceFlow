import { ReportsService } from "@/features/reports/service";
import { ReportsView } from "@/features/reports/components/reports-view";

export const dynamic = "force-dynamic";

export default async function ReportsPage() {
  let reportsData;
  try {
    reportsData = await ReportsService.getReportsData();
  } catch (error) {
    console.error("Error generating reports:", error);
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
        <p className="eyebrow">ANALYTICS</p>
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900 mt-1">
          Business Reports
        </h1>
        <p className="text-xs text-neutral-500 mt-0.5">
          Financial performance, project distributions, cashflow trends, and 30-day forecast.
        </p>
      </div>

      <ReportsView data={reportsData} />
    </section>
  );
}

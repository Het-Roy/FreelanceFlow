import { connectDB } from "@/lib/db/connection";
import { Client, Project, Task, Payment, Deliverable } from "@/models";
import { ReportsData, DashboardStats } from "./types";
import {
  calculateProjectFinancials,
  calculateReceivedRevenue,
  isTaskOverdue,
} from "@/lib/utils/calculations";

export class ReportsService {
  static async getReportsData(): Promise<ReportsData> {
    await connectDB();

    const [clients, projects, tasks, payments, deliverables] = await Promise.all([
      Client.find({ isArchived: { $ne: true } }).lean(),
      Project.find({ isArchived: { $ne: true } })
        .populate("clientId", "name")
        .lean(),
      Task.find().populate("projectId", "title").lean(),
      Payment.find().lean(),
      Deliverable.find().lean(),
    ]);

    // 1. Calculate General Stats
    const totalClients = clients.length;
    const totalProjects = projects.length;
    const activeProjects = projects.filter((p) => p.status === "In Progress").length;
    const completedProjects = projects.filter((p) => p.status === "Completed").length;

    // Total recorded revenue from all successful payments
    const totalRevenue = calculateReceivedRevenue(
      payments.map((p) => ({
        amount: p.amount,
        paymentStatus: p.paymentStatus,
      }))
    );

    // Calculate outstanding balance across active projects (exclude cancelled)
    let outstandingBalance = 0;
    const projectFinancials = projects.map((project) => {
      const projPayments = payments.filter(
        (p) => p.projectId.toString() === project._id.toString()
      );
      const financials = calculateProjectFinancials(
        project.budget,
        projPayments.map((p) => ({
          amount: p.amount,
          paymentStatus: p.paymentStatus,
        }))
      );

      if (project.status !== "Cancelled") {
        outstandingBalance += financials.outstandingBalance;
      }

      const clientName =
        project.clientId &&
        typeof project.clientId === "object" &&
        "name" in project.clientId
          ? (project.clientId as { name?: string }).name || "Unknown Client"
          : "Unknown Client";

      return {
        id: project._id.toString(),
        title: project.title,
        clientName,
        budget: project.budget,
        received: financials.receivedRevenue,
        balance: financials.outstandingBalance,
        status: project.status,
      };
    });

    // Overdue tasks
    const overdueTasks = tasks.filter((t) =>
      isTaskOverdue(t.deadline, t.status)
    );
    const overdueTasksCount = overdueTasks.length;

    // Pending deliverables
    const pendingDeliverablesCount = deliverables.filter(
      (d) => d.status === "Pending" || d.status === "Revision Required"
    ).length;

    // Upcoming deadlines in the next 30 days
    const now = new Date();
    const thirtyDaysAhead = new Date();
    thirtyDaysAhead.setDate(now.getDate() + 30);

    const upcomingProjectDeadlines = projects
      .filter((p) => {
        if (!p.deadline || p.status === "Completed" || p.status === "Cancelled")
          return false;
        const d = new Date(p.deadline);
        return d >= now && d <= thirtyDaysAhead;
      })
      .map((p) => ({
        id: p._id.toString(),
        title: p.title,
        type: "Project" as const,
        deadline: p.deadline!.toISOString(),
        associatedTitle:
          p.clientId && typeof p.clientId === "object" && "name" in p.clientId
            ? (p.clientId as { name?: string }).name || ""
            : "",
        priority: p.priority,
      }));

    const upcomingTaskDeadlines = tasks
      .filter((t) => {
        if (!t.deadline || t.status === "Completed") return false;
        const d = new Date(t.deadline);
        return d >= now && d <= thirtyDaysAhead;
      })
      .map((t) => ({
        id: t._id.toString(),
        title: t.title,
        type: "Task" as const,
        deadline: t.deadline!.toISOString(),
        associatedTitle:
          t.projectId && typeof t.projectId === "object" && "title" in t.projectId
            ? (t.projectId as { title?: string }).title || ""
            : "",
        priority: t.priority,
      }));

    const upcomingDeadlines = [
      ...upcomingProjectDeadlines,
      ...upcomingTaskDeadlines,
    ].sort(
      (a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
    );

    const upcomingDeadlinesCount = upcomingDeadlines.length;

    // 2. Monthly Revenue Trends (last 6 months)
    const monthMap = new Map<string, number>();
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const monthKey = d.toLocaleString("en-US", { month: "short", year: "2-digit" });
      monthMap.set(monthKey, 0);
    }

    payments.forEach((payment) => {
      if (payment.paymentStatus === "Successful" && payment.paymentDate) {
        const d = new Date(payment.paymentDate);
        const monthKey = d.toLocaleString("en-US", { month: "short", year: "2-digit" });
        if (monthMap.has(monthKey)) {
          monthMap.set(
            monthKey,
            (monthMap.get(monthKey) || 0) + payment.amount
          );
        }
      }
    });

    const revenueTrends = Array.from(monthMap.entries()).map(([month, revenue]) => ({
      month,
      revenue: Math.round(revenue),
    }));

    // 3. Project Status Distribution
    const statusMap: Record<string, number> = {
      Planning: 0,
      "In Progress": 0,
      "On Hold": 0,
      Completed: 0,
      Cancelled: 0,
    };
    projects.forEach((p) => {
      if (statusMap[p.status] !== undefined) {
        statusMap[p.status]++;
      }
    });

    const statusDistribution = Object.entries(statusMap).map(([status, count]) => ({
      status,
      count,
    }));

    // 4. Overall task completion rate
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === "Completed").length;
    const taskCompletionRate =
      totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    const stats: DashboardStats = {
      totalClients,
      totalProjects,
      activeProjects,
      completedProjects,
      totalRevenue,
      outstandingBalance: Math.round(outstandingBalance * 100) / 100,
      upcomingDeadlinesCount,
      overdueTasksCount,
      pendingDeliverablesCount,
    };

    return {
      stats,
      revenueTrends,
      statusDistribution,
      projectFinancials,
      upcomingDeadlines,
      taskCompletionRate,
    };
  }
}


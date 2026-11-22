export interface DashboardStats {
  totalClients: number;
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  totalRevenue: number;
  outstandingBalance: number;
  upcomingDeadlinesCount: number;
  overdueTasksCount: number;
  pendingDeliverablesCount: number;
}

export interface RevenueTrendPoint {
  month: string;
  revenue: number;
}

export interface ProjectStatusPoint {
  status: string;
  count: number;
}

export interface ProjectFinancialItem {
  id: string;
  title: string;
  clientName: string;
  budget: number;
  received: number;
  balance: number;
  status: string;
}

export interface UpcomingDeadlineItem {
  id: string;
  title: string;
  type: "Project" | "Task";
  deadline: string;
  associatedTitle: string;
  priority: string;
}

export interface ReportsData {
  stats: DashboardStats;
  revenueTrends: RevenueTrendPoint[];
  statusDistribution: ProjectStatusPoint[];
  projectFinancials: ProjectFinancialItem[];
  upcomingDeadlines: UpcomingDeadlineItem[];
  taskCompletionRate: number;
}


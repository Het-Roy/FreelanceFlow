import { ClientDTO } from "@/features/clients/types";

export type ProjectStatus = "Planning" | "In Progress" | "On Hold" | "Completed" | "Cancelled";
export type ProjectPriority = "Low" | "Medium" | "High";

export interface ProjectDTO {
  _id: string;
  title: string;
  description?: string;
  clientId: string | ClientDTO;
  budget: number;
  startDate?: string | null;
  deadline?: string | null;
  priority: ProjectPriority;
  status: ProjectStatus;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;

  // Calculated fields
  progress?: number;
  receivedRevenue?: number;
  outstandingBalance?: number;
  isOverpaid?: boolean;
  totalTasks?: number;
  completedTasks?: number;
  deliverableCount?: number;
}


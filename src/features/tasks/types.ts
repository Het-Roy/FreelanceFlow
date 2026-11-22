export type TaskStatus = "To Do" | "In Progress" | "Completed";
export type TaskPriority = "Low" | "Medium" | "High";

export interface TaskDTO {
  _id: string;
  title: string;
  description?: string;
  projectId: string;
  projectTitle?: string;
  isMilestone: boolean;
  deadline?: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  completionDate?: string | null;
  isOverdue?: boolean;
  createdAt: string;
  updatedAt: string;
}


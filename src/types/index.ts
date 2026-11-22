export * from "../features/clients/types";
export * from "../features/projects/types";
export * from "../features/tasks/types";
export * from "../features/deliverables/types";
export * from "../features/payments/types";
export * from "../features/reports/types";

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  details?: Record<string, string[]>;
}


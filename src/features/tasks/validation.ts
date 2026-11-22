import { z } from "zod";
import { objectIdSchema } from "@/features/clients/validation";

export const taskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Task title must be at least 2 characters")
    .max(200, "Task title cannot exceed 200 characters"),
  description: z.string().trim().max(1000).optional().default(""),
  projectId: objectIdSchema,
  isMilestone: z.boolean().optional().default(false),
  deadline: z.string().optional().nullable(),
  priority: z.enum(["Low", "Medium", "High"]).default("Medium"),
  status: z.enum(["To Do", "In Progress", "Completed"]).default("To Do"),
});

export const updateTaskSchema = taskSchema.partial();

export type TaskInput = z.infer<typeof taskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;


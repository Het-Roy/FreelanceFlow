import { z } from "zod";
import { objectIdSchema } from "@/features/clients/validation";

export { objectIdSchema };

export const projectSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Project title must be at least 2 characters")
    .max(200, "Project title cannot exceed 200 characters"),
  description: z.string().trim().max(2000, "Description cannot exceed 2000 characters").optional().default(""),
  clientId: objectIdSchema,
  budget: z.coerce
    .number({ message: "Budget must be a valid number" })
    .min(0, "Budget cannot be negative"),
  startDate: z.string().optional().nullable(),
  deadline: z.string().optional().nullable(),
  priority: z.enum(["Low", "Medium", "High"]).default("Medium"),
  status: z
    .enum(["Planning", "In Progress", "On Hold", "Completed", "Cancelled"])
    .default("Planning"),
});

export const updateProjectSchema = projectSchema.partial();

export type ProjectInput = z.infer<typeof projectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;


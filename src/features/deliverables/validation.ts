import { z } from "zod";
import { objectIdSchema } from "@/features/clients/validation";

export const deliverableSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Title must be at least 2 characters")
    .max(200, "Title cannot exceed 200 characters"),
  description: z.string().trim().max(1000).optional().default(""),
  projectId: objectIdSchema,
  submissionDate: z.string().optional().nullable(),
  status: z
    .enum(["Pending", "Submitted", "Approved", "Revision Required"])
    .default("Pending"),
  fileUrl: z.string().trim().optional().default(""),
  fileName: z.string().trim().optional().default(""),
  fileSize: z.number().optional().default(0),
  statusNote: z.string().trim().max(500).optional().default(""),
});

export const updateDeliverableSchema = deliverableSchema.partial();

export type DeliverableInput = z.infer<typeof deliverableSchema>;
export type UpdateDeliverableInput = z.infer<typeof updateDeliverableSchema>;


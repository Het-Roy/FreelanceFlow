import { z } from "zod";

export const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid record identifier");

export const clientSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(120, "Name cannot exceed 120 characters"),
  email: z
    .string()
    .trim()
    .email("Please provide a valid email address")
    .max(150, "Email cannot exceed 150 characters"),
  phone: z.string().trim().max(50, "Phone cannot exceed 50 characters").optional().default(""),
  company: z.string().trim().max(120, "Company name cannot exceed 120 characters").optional().default(""),
  address: z.string().trim().max(300, "Address cannot exceed 300 characters").optional().default(""),
  notes: z.string().trim().max(1000, "Notes cannot exceed 1000 characters").optional().default(""),
});

export const updateClientSchema = clientSchema.partial();

export type ClientInput = z.infer<typeof clientSchema>;
export type UpdateClientInput = z.infer<typeof updateClientSchema>;


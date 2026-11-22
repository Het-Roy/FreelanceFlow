import { z } from "zod";
import { objectIdSchema } from "@/features/clients/validation";

export const paymentSchema = z.object({
  projectId: objectIdSchema,
  amount: z.coerce
    .number({ message: "Amount must be a valid number" })
    .positive("Payment amount must be greater than zero"),
  paymentDate: z.string().min(1, "Payment date is required"),
  paymentMethod: z.enum([
    "Bank Transfer",
    "UPI",
    "Credit Card",
    "PayPal",
    "Cash",
    "Other",
  ]),
  paymentStatus: z.enum(["Successful", "Pending", "Failed"]).default("Successful"),
  description: z.string().trim().max(500).optional().default(""),
  isAdvancePayment: z.boolean().optional().default(false),
});

export const updatePaymentSchema = paymentSchema.partial();

export type PaymentInput = z.infer<typeof paymentSchema>;
export type UpdatePaymentInput = z.infer<typeof updatePaymentSchema>;


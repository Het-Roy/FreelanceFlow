"use server";

import { revalidatePath } from "next/cache";
import { PaymentService } from "./service";
import { PaymentInput, UpdatePaymentInput } from "./validation";

export async function createPaymentAction(data: PaymentInput) {
  try {
    const payment = await PaymentService.createPayment(data);
    revalidatePath("/payments");
    revalidatePath(`/projects/${data.projectId}`);
    revalidatePath("/clients");
    revalidatePath("/");
    revalidatePath("/reports");
    return { success: true, data: payment };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to record payment";
    return { success: false, error: message };
  }
}

export async function updatePaymentAction(
  id: string,
  data: UpdatePaymentInput,
  projectId?: string
) {
  try {
    const payment = await PaymentService.updatePayment(id, data);
    revalidatePath("/payments");
    if (projectId || payment?.projectId) {
      revalidatePath(`/projects/${projectId || payment?.projectId}`);
    }
    revalidatePath("/");
    revalidatePath("/reports");
    return { success: true, data: payment };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to update payment";
    return { success: false, error: message };
  }
}

export async function deletePaymentAction(id: string, projectId?: string) {
  try {
    await PaymentService.deletePayment(id);
    revalidatePath("/payments");
    if (projectId) {
      revalidatePath(`/projects/${projectId}`);
    }
    revalidatePath("/");
    revalidatePath("/reports");
    return { success: true };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to delete payment";
    return { success: false, error: message };
  }
}


"use server";

import { revalidatePath } from "next/cache";
import { DeliverableService } from "./service";
import { DeliverableInput, UpdateDeliverableInput } from "./validation";

export async function createDeliverableAction(data: DeliverableInput) {
  try {
    const deliverable = await DeliverableService.createDeliverable(data);
    revalidatePath("/deliverables");
    revalidatePath(`/projects/${data.projectId}`);
    revalidatePath("/");
    revalidatePath("/reports");
    return { success: true, data: deliverable };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to create deliverable";
    return { success: false, error: message };
  }
}

export async function updateDeliverableAction(
  id: string,
  data: UpdateDeliverableInput,
  projectId?: string
) {
  try {
    const deliverable = await DeliverableService.updateDeliverable(id, data);
    revalidatePath("/deliverables");
    if (projectId || deliverable?.projectId) {
      revalidatePath(`/projects/${projectId || deliverable?.projectId}`);
    }
    revalidatePath("/");
    revalidatePath("/reports");
    return { success: true, data: deliverable };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to update deliverable";
    return { success: false, error: message };
  }
}

export async function deleteDeliverableAction(id: string, projectId?: string) {
  try {
    await DeliverableService.deleteDeliverable(id);
    revalidatePath("/deliverables");
    if (projectId) {
      revalidatePath(`/projects/${projectId}`);
    }
    revalidatePath("/");
    revalidatePath("/reports");
    return { success: true };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to delete deliverable";
    return { success: false, error: message };
  }
}


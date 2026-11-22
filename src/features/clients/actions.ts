"use server";

import { revalidatePath } from "next/cache";
import { ClientService } from "./service";
import { ClientInput, UpdateClientInput } from "./validation";

export async function createClientAction(data: ClientInput) {
  try {
    const client = await ClientService.createClient(data);
    revalidatePath("/clients");
    revalidatePath("/");
    revalidatePath("/reports");
    return { success: true, data: client };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to create client";
    return { success: false, error: message };
  }
}

export async function updateClientAction(id: string, data: UpdateClientInput) {
  try {
    const client = await ClientService.updateClient(id, data);
    revalidatePath("/clients");
    revalidatePath(`/clients/${id}`);
    revalidatePath("/");
    return { success: true, data: client };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to update client";
    return { success: false, error: message };
  }
}

export async function deleteOrArchiveClientAction(id: string, mode: "archive" | "delete" = "archive") {
  try {
    const result = await ClientService.deleteOrArchiveClient(id, mode);
    revalidatePath("/clients");
    revalidatePath("/");
    return result;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to delete/archive client";
    return { success: false as const, error: message };
  }
}


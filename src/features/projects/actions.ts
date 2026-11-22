"use server";

import { revalidatePath } from "next/cache";
import { ProjectService } from "./service";
import { ProjectInput, UpdateProjectInput } from "./validation";

export async function createProjectAction(data: ProjectInput) {
  try {
    const project = await ProjectService.createProject(data);
    revalidatePath("/projects");
    revalidatePath(`/clients/${data.clientId}`);
    revalidatePath("/");
    revalidatePath("/reports");
    return { success: true, data: project };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to create project";
    return { success: false, error: message };
  }
}

export async function updateProjectAction(id: string, data: UpdateProjectInput) {
  try {
    const project = await ProjectService.updateProject(id, data);
    revalidatePath("/projects");
    revalidatePath(`/projects/${id}`);
    revalidatePath("/");
    revalidatePath("/reports");
    return { success: true, data: project };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to update project";
    return { success: false, error: message };
  }
}

export async function deleteOrArchiveProjectAction(id: string, mode: "archive" | "delete" = "archive") {
  try {
    const result = await ProjectService.deleteOrArchiveProject(id, mode);
    revalidatePath("/projects");
    revalidatePath("/");
    revalidatePath("/reports");
    return result;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to delete/archive project";
    return { success: false as const, error: message };
  }
}


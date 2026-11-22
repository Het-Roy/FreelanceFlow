"use server";

import { revalidatePath } from "next/cache";
import { TaskService } from "./service";
import { TaskInput, UpdateTaskInput } from "./validation";

export async function createTaskAction(data: TaskInput) {
  try {
    const task = await TaskService.createTask(data);
    revalidatePath("/tasks");
    revalidatePath(`/projects/${data.projectId}`);
    revalidatePath("/");
    revalidatePath("/reports");
    return { success: true, data: task };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to create task";
    return { success: false, error: message };
  }
}

export async function updateTaskAction(id: string, data: UpdateTaskInput, projectId?: string) {
  try {
    const task = await TaskService.updateTask(id, data);
    revalidatePath("/tasks");
    if (projectId || task?.projectId) {
      revalidatePath(`/projects/${projectId || task?.projectId}`);
    }
    revalidatePath("/");
    revalidatePath("/reports");
    return { success: true, data: task };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to update task";
    return { success: false, error: message };
  }
}

export async function deleteTaskAction(id: string, projectId?: string) {
  try {
    await TaskService.deleteTask(id);
    revalidatePath("/tasks");
    if (projectId) {
      revalidatePath(`/projects/${projectId}`);
    }
    revalidatePath("/");
    revalidatePath("/reports");
    return { success: true };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to delete task";
    return { success: false, error: message };
  }
}


import { connectDB } from "@/lib/db/connection";
import { Task, Project } from "@/models";
import { taskSchema, updateTaskSchema, TaskInput, UpdateTaskInput } from "./validation";
import { TaskDTO } from "./types";
import { isTaskOverdue } from "@/lib/utils/calculations";

export class TaskService {
  static async listTasks(params?: {
    projectId?: string;
    status?: string;
    priority?: string;
    isMilestone?: boolean;
    search?: string;
  }): Promise<TaskDTO[]> {
    await connectDB();

    const query: Record<string, unknown> = {};

    if (params?.projectId) {
      query.projectId = params.projectId;
    }

    if (params?.status && params.status !== "ALL") {
      query.status = params.status;
    }

    if (params?.priority && params.priority !== "ALL") {
      query.priority = params.priority;
    }

    if (params?.isMilestone !== undefined) {
      query.isMilestone = params.isMilestone;
    }

    if (params?.search && params.search.trim() !== "") {
      const searchRegex = new RegExp(params.search.trim(), "i");
      query.$or = [{ title: searchRegex }, { description: searchRegex }];
    }

    const tasks = await Task.find(query)
      .populate("projectId", "title")
      .sort({ deadline: 1, createdAt: -1 })
      .lean();

    return tasks.map((task) => {
      const overdue = isTaskOverdue(task.deadline, task.status);

      return {
        _id: task._id.toString(),
        title: task.title,
        description: task.description || "",
        projectId: task.projectId
          ? typeof task.projectId === "object" && "_id" in (task.projectId as object)
            ? String((task.projectId as unknown as Record<string, unknown>)._id)
            : String(task.projectId)
          : "",
        projectTitle:
          task.projectId && typeof task.projectId === "object" && "title" in (task.projectId as object)
            ? String((task.projectId as unknown as Record<string, unknown>).title || "")
            : undefined,
        isMilestone: Boolean(task.isMilestone),
        deadline: task.deadline ? task.deadline.toISOString() : null,
        priority: task.priority,
        status: task.status,
        completionDate: task.completionDate ? task.completionDate.toISOString() : null,
        isOverdue: overdue,
        createdAt: task.createdAt ? task.createdAt.toISOString() : new Date().toISOString(),
        updatedAt: task.updatedAt ? task.updatedAt.toISOString() : new Date().toISOString(),
      };
    });
  }

  static async getTaskById(id: string): Promise<TaskDTO | null> {
    await connectDB();

    const task = await Task.findById(id).populate("projectId", "title").lean();
    if (!task) return null;

    return {
      _id: task._id.toString(),
      title: task.title,
      description: task.description || "",
      projectId: task.projectId
        ? typeof task.projectId === "object" && "_id" in (task.projectId as object)
          ? String((task.projectId as unknown as Record<string, unknown>)._id)
          : String(task.projectId)
        : "",
      projectTitle:
        task.projectId && typeof task.projectId === "object" && "title" in (task.projectId as object)
          ? String((task.projectId as unknown as Record<string, unknown>).title || "")
          : undefined,
      isMilestone: Boolean(task.isMilestone),
      deadline: task.deadline ? task.deadline.toISOString() : null,
      priority: task.priority,
      status: task.status,
      completionDate: task.completionDate ? task.completionDate.toISOString() : null,
      isOverdue: isTaskOverdue(task.deadline, task.status),
      createdAt: task.createdAt ? task.createdAt.toISOString() : new Date().toISOString(),
      updatedAt: task.updatedAt ? task.updatedAt.toISOString() : new Date().toISOString(),
    };
  }

  static async createTask(input: TaskInput): Promise<TaskDTO> {
    const validated = taskSchema.parse(input);
    await connectDB();

    const project = await Project.findById(validated.projectId);
    if (!project) {
      throw new Error("Associated project does not exist");
    }

    const completionDate =
      validated.status === "Completed" ? new Date() : null;

    const task = await Task.create({
      ...validated,
      deadline: validated.deadline ? new Date(validated.deadline) : undefined,
      completionDate: completionDate ?? undefined,
    });

    const createdId = task._id.toString();
    const populated = await TaskService.getTaskById(createdId);
    if (!populated) throw new Error("Could not retrieve created task");
    return populated;
  }

  static async updateTask(id: string, input: UpdateTaskInput): Promise<TaskDTO | null> {
    const validated = updateTaskSchema.parse(input);
    await connectDB();

    const existing = await Task.findById(id);
    if (!existing) return null;

    const updatePayload: Record<string, unknown> = { ...validated };

    if (validated.deadline !== undefined) {
      updatePayload.deadline = validated.deadline ? new Date(validated.deadline) : null;
    }

    if (validated.status) {
      if (validated.status === "Completed" && existing.status !== "Completed") {
        updatePayload.completionDate = new Date();
      } else if (validated.status !== "Completed" && existing.status === "Completed") {
        updatePayload.completionDate = null;
      }
    }

    const updated = await Task.findByIdAndUpdate(
      id,
      { $set: updatePayload },
      { new: true, runValidators: true }
    );

    if (!updated) return null;
    return TaskService.getTaskById(id);
  }

  static async deleteTask(id: string): Promise<boolean> {
    await connectDB();
    const result = await Task.findByIdAndDelete(id);
    return Boolean(result);
  }
}


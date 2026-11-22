import { NextRequest, NextResponse } from "next/server";
import { TaskService } from "@/features/tasks/service";
import { taskSchema } from "@/features/tasks/validation";
import { ZodError } from "zod";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get("projectId") || undefined;
    const status = searchParams.get("status") || undefined;
    const priority = searchParams.get("priority") || undefined;
    const isMilestone = searchParams.get("isMilestone")
      ? searchParams.get("isMilestone") === "true"
      : undefined;
    const search = searchParams.get("search") || undefined;

    const tasks = await TaskService.listTasks({
      projectId,
      status,
      priority,
      isMilestone,
      search,
    });
    return NextResponse.json({ success: true, data: tasks });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch tasks";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = taskSchema.parse(body);
    const task = await TaskService.createTask(validated);
    return NextResponse.json({ success: true, data: task }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { success: false, error: "Validation failed", details: error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    const message = error instanceof Error ? error.message : "Failed to create task";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}


import { NextRequest, NextResponse } from "next/server";
import { ProjectService } from "@/features/projects/service";
import { projectSchema } from "@/features/projects/validation";
import { ZodError } from "zod";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const clientId = searchParams.get("clientId") || undefined;
    const status = searchParams.get("status") || undefined;
    const priority = searchParams.get("priority") || undefined;
    const search = searchParams.get("search") || undefined;
    const includeArchived = searchParams.get("includeArchived") === "true";
    const sortBy = (searchParams.get("sortBy") as "deadline" | "createdAt" | "budget" | "title") || undefined;
    const sortOrder = (searchParams.get("sortOrder") as "asc" | "desc") || undefined;

    const projects = await ProjectService.listProjects({
      clientId,
      status,
      priority,
      search,
      includeArchived,
      sortBy,
      sortOrder,
    });
    return NextResponse.json({ success: true, data: projects });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch projects";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = projectSchema.parse(body);
    const project = await ProjectService.createProject(validated);
    return NextResponse.json({ success: true, data: project }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { success: false, error: "Validation failed", details: error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    const message = error instanceof Error ? error.message : "Failed to create project";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}


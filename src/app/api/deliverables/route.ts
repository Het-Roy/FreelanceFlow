import { NextRequest, NextResponse } from "next/server";
import { DeliverableService } from "@/features/deliverables/service";
import { deliverableSchema } from "@/features/deliverables/validation";
import { ZodError } from "zod";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get("projectId") || undefined;
    const status = searchParams.get("status") || undefined;
    const search = searchParams.get("search") || undefined;

    const deliverables = await DeliverableService.listDeliverables({
      projectId,
      status,
      search,
    });
    return NextResponse.json({ success: true, data: deliverables });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch deliverables";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = deliverableSchema.parse(body);
    const deliverable = await DeliverableService.createDeliverable(validated);
    return NextResponse.json({ success: true, data: deliverable }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { success: false, error: "Validation failed", details: error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    const message = error instanceof Error ? error.message : "Failed to create deliverable";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}


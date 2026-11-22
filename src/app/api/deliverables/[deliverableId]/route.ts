import { NextRequest, NextResponse } from "next/server";
import { DeliverableService } from "@/features/deliverables/service";
import { updateDeliverableSchema } from "@/features/deliverables/validation";
import { objectIdSchema } from "@/features/clients/validation";
import { ZodError } from "zod";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ deliverableId: string }> }
) {
  try {
    const { deliverableId } = await params;
    objectIdSchema.parse(deliverableId);

    const deliverable = await DeliverableService.getDeliverableById(deliverableId);
    if (!deliverable) {
      return NextResponse.json({ success: false, error: "Deliverable not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: deliverable });
  } catch (error: unknown) {
    if (error instanceof ZodError) {
      return NextResponse.json({ success: false, error: "Invalid deliverable ID format" }, { status: 400 });
    }
    const message = error instanceof Error ? error.message : "Server error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ deliverableId: string }> }
) {
  try {
    const { deliverableId } = await params;
    objectIdSchema.parse(deliverableId);
    const body = await request.json();
    const validated = updateDeliverableSchema.parse(body);

    const updated = await DeliverableService.updateDeliverable(deliverableId, validated);
    if (!updated) {
      return NextResponse.json({ success: false, error: "Deliverable not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: updated });
  } catch (error: unknown) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { success: false, error: "Validation failed", details: error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    const message = error instanceof Error ? error.message : "Server error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ deliverableId: string }> }
) {
  try {
    const { deliverableId } = await params;
    objectIdSchema.parse(deliverableId);

    const deleted = await DeliverableService.deleteDeliverable(deliverableId);
    if (!deleted) {
      return NextResponse.json({ success: false, error: "Deliverable not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: "Deliverable deleted successfully" });
  } catch (error: unknown) {
    if (error instanceof ZodError) {
      return NextResponse.json({ success: false, error: "Invalid deliverable ID format" }, { status: 400 });
    }
    const message = error instanceof Error ? error.message : "Server error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}


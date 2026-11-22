import { NextRequest, NextResponse } from "next/server";
import { PaymentService } from "@/features/payments/service";
import { updatePaymentSchema } from "@/features/payments/validation";
import { objectIdSchema } from "@/features/clients/validation";
import { ZodError } from "zod";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ paymentId: string }> }
) {
  try {
    const { paymentId } = await params;
    objectIdSchema.parse(paymentId);

    const payment = await PaymentService.getPaymentById(paymentId);
    if (!payment) {
      return NextResponse.json({ success: false, error: "Payment not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: payment });
  } catch (error: unknown) {
    if (error instanceof ZodError) {
      return NextResponse.json({ success: false, error: "Invalid payment ID format" }, { status: 400 });
    }
    const message = error instanceof Error ? error.message : "Server error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ paymentId: string }> }
) {
  try {
    const { paymentId } = await params;
    objectIdSchema.parse(paymentId);
    const body = await request.json();
    const validated = updatePaymentSchema.parse(body);

    const updated = await PaymentService.updatePayment(paymentId, validated);
    if (!updated) {
      return NextResponse.json({ success: false, error: "Payment not found" }, { status: 404 });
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
  { params }: { params: Promise<{ paymentId: string }> }
) {
  try {
    const { paymentId } = await params;
    objectIdSchema.parse(paymentId);

    const deleted = await PaymentService.deletePayment(paymentId);
    if (!deleted) {
      return NextResponse.json({ success: false, error: "Payment not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: "Payment deleted successfully" });
  } catch (error: unknown) {
    if (error instanceof ZodError) {
      return NextResponse.json({ success: false, error: "Invalid payment ID format" }, { status: 400 });
    }
    const message = error instanceof Error ? error.message : "Server error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}


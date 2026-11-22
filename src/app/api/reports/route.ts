import { NextResponse } from "next/server";
import { ReportsService } from "@/features/reports/service";

export async function GET() {
  try {
    const data = await ReportsService.getReportsData();
    return NextResponse.json({ success: true, data });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to compile reports";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}


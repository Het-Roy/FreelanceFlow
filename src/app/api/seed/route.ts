import { NextResponse } from "next/server";
import { sampleSeedData } from "@/lib/db/seed";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const result = await sampleSeedData();
    return NextResponse.json({
      success: true,
      message: "Database seeded successfully with realistic demonstration records.",
      data: result,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to seed database";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { ClientService } from "@/features/clients/service";
import { clientSchema } from "@/features/clients/validation";
import { ZodError } from "zod";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || undefined;
    const includeArchived = searchParams.get("includeArchived") === "true";

    const clients = await ClientService.listClients({ search, includeArchived });
    return NextResponse.json({ success: true, data: clients });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch clients";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = clientSchema.parse(body);
    const client = await ClientService.createClient(validated);
    return NextResponse.json({ success: true, data: client }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { success: false, error: "Validation failed", details: error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    const message = error instanceof Error ? error.message : "Failed to create client";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}


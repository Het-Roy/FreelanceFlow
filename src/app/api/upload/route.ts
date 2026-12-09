import { NextRequest, NextResponse } from "next/server";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB limit
const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "application/zip",
  "application/x-zip-compressed",
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/svg+xml",
  "text/plain",
  "text/markdown",
  "application/json",
];

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ success: false, error: "No file provided" }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { success: false, error: "File exceeds 10MB size limit" },
        { status: 400 }
      );
    }

    if (file.type && !ALLOWED_MIME_TYPES.includes(file.type)) {
      return NextResponse.json(
        {
          success: false,
          error: `Unsupported file type (${file.type}). Allowed: PDF, ZIP, PNG, JPG, WEBP, SVG, TXT, MD, JSON`,
        },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const mimeType = file.type || "application/octet-stream";

    // Use Vercel Blob when configured in production/staging
    const blobToken = process.env.BLOB_READ_WRITE_TOKEN;
    if (blobToken) {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const pathname = `deliverables/${Date.now()}-${safeName}`;
      const blobRes = await fetch(`https://blob.vercel-storage.com/${pathname}`, {
        method: "PUT",
        headers: {
          authorization: `Bearer ${blobToken}`,
          "x-api-version": "7",
          "content-type": mimeType,
          "x-content-type": mimeType,
          "x-access": "public",
        },
        body: buffer,
      });

      if (!blobRes.ok) {
        return NextResponse.json(
          { success: false, error: "Cloud file upload failed" },
          { status: 502 }
        );
      }

      const blobData = (await blobRes.json()) as { url: string };
      return NextResponse.json({
        success: true,
        data: {
          url: blobData.url,
          name: file.name,
          size: file.size,
          type: mimeType,
        },
      });
    }

    // Fallback: data URL when no external blob storage is configured
    const base64Data = buffer.toString("base64");
    const dataUrl = `data:${mimeType};base64,${base64Data}`;

    return NextResponse.json({
      success: true,
      data: {
        url: dataUrl,
        name: file.name,
        size: file.size,
        type: mimeType,
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to process upload";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}


import { NextResponse } from "next/server";

import { assertAdmin } from "@/lib/auth";
import { createMuxDirectUpload } from "@/lib/mux";

export const runtime = "nodejs";

function readPayloadValue(payload: unknown, key: string) {
  if (!payload || typeof payload !== "object" || !(key in payload)) {
    return "";
  }

  const value = (payload as Record<string, unknown>)[key];

  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  try {
    await assertAdmin();

    const payload = await request.json();
    const courseId = readPayloadValue(payload, "courseId");
    const sectionId = readPayloadValue(payload, "sectionId");
    const title = readPayloadValue(payload, "title");

    if (!courseId || !sectionId || !title) {
      return NextResponse.json(
        { error: "courseId, sectionId, and title are required." },
        { status: 400 },
      );
    }

    const upload = await createMuxDirectUpload({
      courseId,
      sectionId,
      title,
    });

    return NextResponse.json(upload, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to create Mux upload.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}

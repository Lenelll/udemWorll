import { NextResponse } from "next/server";

import { assertAdmin } from "@/lib/auth";
import { getMuxDirectUploadStatus } from "@/lib/mux";

export const runtime = "nodejs";

type UploadStatusRouteProps = {
  params: Promise<{ uploadId: string }>;
};

export async function GET(_request: Request, { params }: UploadStatusRouteProps) {
  try {
    await assertAdmin();

    const { uploadId } = await params;
    const status = await getMuxDirectUploadStatus(uploadId);

    return NextResponse.json(status);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to read Mux upload.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}

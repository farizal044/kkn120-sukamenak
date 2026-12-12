import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { createContentCoverUploadSignature } from "@/lib/cloudinary";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const contentType = new URL(request.url).searchParams.get("type");
  if (contentType !== "program" && contentType !== "activity") {
    return NextResponse.json(
      { error: "Jenis foto sampul tidak valid." },
      { status: 400 },
    );
  }

  const signature = createContentCoverUploadSignature(contentType);
  if (!signature) {
    return NextResponse.json(
      {
        error:
          "Upload dinonaktifkan: konfigurasi Cloudinary (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) belum lengkap.",
      },
      { status: 503 },
    );
  }

  return NextResponse.json(signature);
}

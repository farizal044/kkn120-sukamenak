import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { createMemberPhotoUploadSignature } from "@/lib/cloudinary";

export async function POST() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const signature = createMemberPhotoUploadSignature();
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

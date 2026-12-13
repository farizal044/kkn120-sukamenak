import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { createVillageAssetUploadSignature } from "@/lib/cloudinary";
import type { VillageAssetType } from "@/lib/media";

function isVillageAssetType(value: string | null): value is VillageAssetType {
  return (
    value === "cover" ||
    value === "potential" ||
    value === "farmer-group" ||
    value === "map-point"
  );
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const asset = new URL(request.url).searchParams.get("asset");
  if (!isVillageAssetType(asset)) {
    return NextResponse.json(
      { error: "Jenis aset desa tidak valid." },
      { status: 400 },
    );
  }

  const signature = createVillageAssetUploadSignature(asset);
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

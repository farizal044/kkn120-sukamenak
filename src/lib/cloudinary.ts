import "server-only";

import { randomUUID } from "node:crypto";
import { v2 as cloudinary } from "cloudinary";

import {
  CONTENT_COVER_PUBLIC_ID_PREFIX,
  isContentCoverCloudinaryId,
  isMemberPhotoCloudinaryId,
  isPageBackgroundCloudinaryId,
  isVillageAssetCloudinaryId,
  PAGE_BACKGROUND_PUBLIC_ID_PREFIX,
  MEMBER_PHOTO_PUBLIC_ID_PREFIX,
  VILLAGE_ASSET_PUBLIC_ID_PREFIX,
  type VillageAssetType,
} from "@/lib/media";

const UPLOAD_FOLDER = "kkn-sukamenak-120";
const MEMBER_PHOTO_FOLDER = `${UPLOAD_FOLDER}/team`;
const CONTENT_COVER_FOLDER = `${UPLOAD_FOLDER}/covers`;
const PAGE_BACKGROUND_FOLDER = `${UPLOAD_FOLDER}/page-backgrounds`;
const VILLAGE_ASSET_FOLDERS: Record<VillageAssetType, string> = {
  cover: `${UPLOAD_FOLDER}/village/covers`,
  potential: `${UPLOAD_FOLDER}/village/potentials`,
  "farmer-group": `${UPLOAD_FOLDER}/village/farmer-groups`,
  "map-point": `${UPLOAD_FOLDER}/village/map-points`,
};

type CloudinaryConfig = {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
};

export function getCloudinaryConfig(): CloudinaryConfig | null {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    return null;
  }

  return { cloudName, apiKey, apiSecret };
}

export type UploadSignature = {
  signature: string;
  timestamp: number;
  apiKey: string;
  cloudName: string;
  folder: string;
};

export type MemberPhotoUploadSignature = UploadSignature & {
  publicId: string;
  resourceType: "image";
};

export type ContentCoverUploadSignature = UploadSignature & {
  publicId: string;
  resourceType: "image";
};

export type PageBackgroundUploadSignature = UploadSignature & {
  publicId: string;
  resourceType: "image";
};

export type VillageAssetUploadSignature = UploadSignature & {
  publicId: string;
  resourceType: "image";
};

/**
 * Signature dibuat di server. `apiSecret` tidak pernah dikirim ke client.
 */
export function createUploadSignature(): UploadSignature | null {
  const config = getCloudinaryConfig();
  if (!config) return null;

  const timestamp = Math.round(Date.now() / 1000);
  const signature = cloudinary.utils.api_sign_request(
    { timestamp, folder: UPLOAD_FOLDER },
    config.apiSecret,
  );

  return {
    signature,
    timestamp,
    apiKey: config.apiKey,
    cloudName: config.cloudName,
    folder: UPLOAD_FOLDER,
  };
}

export function createMemberPhotoUploadSignature():
  | MemberPhotoUploadSignature
  | null {
  const config = getCloudinaryConfig();
  if (!config) return null;

  const timestamp = Math.round(Date.now() / 1000);
  const folder = MEMBER_PHOTO_FOLDER;
  const publicId = `${MEMBER_PHOTO_PUBLIC_ID_PREFIX}${randomUUID()}`;
  const signature = cloudinary.utils.api_sign_request(
    { timestamp, folder, public_id: publicId },
    config.apiSecret,
  );

  return {
    signature,
    timestamp,
    apiKey: config.apiKey,
    cloudName: config.cloudName,
    folder,
    publicId,
    resourceType: "image",
  };
}

export function createContentCoverUploadSignature(
  contentType: "program" | "activity",
): ContentCoverUploadSignature | null {
  const config = getCloudinaryConfig();
  if (!config) return null;

  const timestamp = Math.round(Date.now() / 1000);
  const folder = `${CONTENT_COVER_FOLDER}/${contentType}s`;
  const publicId = `${CONTENT_COVER_PUBLIC_ID_PREFIX[contentType]}${randomUUID()}`;
  const signature = cloudinary.utils.api_sign_request(
    { timestamp, folder, public_id: publicId },
    config.apiSecret,
  );

  return {
    signature,
    timestamp,
    apiKey: config.apiKey,
    cloudName: config.cloudName,
    folder,
    publicId,
    resourceType: "image",
  };
}

export function createPageBackgroundUploadSignature():
  | PageBackgroundUploadSignature
  | null {
  const config = getCloudinaryConfig();
  if (!config) return null;

  const timestamp = Math.round(Date.now() / 1000);
  const publicId = `${PAGE_BACKGROUND_PUBLIC_ID_PREFIX}${randomUUID()}`;
  const signature = cloudinary.utils.api_sign_request(
    {
      timestamp,
      folder: PAGE_BACKGROUND_FOLDER,
      public_id: publicId,
    },
    config.apiSecret,
  );

  return {
    signature,
    timestamp,
    apiKey: config.apiKey,
    cloudName: config.cloudName,
    folder: PAGE_BACKGROUND_FOLDER,
    publicId,
    resourceType: "image",
  };
}

export function createVillageAssetUploadSignature(
  asset: VillageAssetType,
): VillageAssetUploadSignature | null {
  const config = getCloudinaryConfig();
  if (!config) return null;

  const timestamp = Math.round(Date.now() / 1000);
  const folder = VILLAGE_ASSET_FOLDERS[asset];
  const publicId = `${VILLAGE_ASSET_PUBLIC_ID_PREFIX[asset]}${randomUUID()}`;
  const signature = cloudinary.utils.api_sign_request(
    { timestamp, folder, public_id: publicId },
    config.apiSecret,
  );

  return {
    signature,
    timestamp,
    apiKey: config.apiKey,
    cloudName: config.cloudName,
    folder,
    publicId,
    resourceType: "image",
  };
}

export async function deleteVillageAsset(publicId: string): Promise<void> {
  if (!isVillageAssetCloudinaryId(publicId)) {
    throw new Error("ID aset desa tidak valid.");
  }

  await deleteCloudinaryImage(publicId, "Cloudinary gagal menghapus aset desa.");
}

export async function deleteMemberPhotoAsset(publicId: string): Promise<void> {
  if (!isMemberPhotoCloudinaryId(publicId)) {
    throw new Error("ID foto anggota tidak valid.");
  }

  await deleteCloudinaryImage(publicId, "Cloudinary gagal menghapus foto anggota.");
}

export async function deletePageBackgroundAsset(publicId: string): Promise<void> {
  if (!isPageBackgroundCloudinaryId(publicId)) {
    throw new Error("ID gambar latar halaman tidak valid.");
  }

  await deleteCloudinaryImage(
    publicId,
    "Cloudinary gagal menghapus gambar latar halaman.",
  );
}

export async function deleteContentCoverAsset(publicId: string): Promise<void> {
  if (!isContentCoverCloudinaryId(publicId)) {
    throw new Error("ID foto sampul tidak valid.");
  }

  await deleteCloudinaryImage(publicId, "Cloudinary gagal menghapus foto sampul.");
}

async function deleteCloudinaryImage(
  publicId: string,
  failureMessage: string,
): Promise<void> {
  const config = getCloudinaryConfig();
  if (!config) {
    throw new Error("Konfigurasi Cloudinary belum lengkap.");
  }

  cloudinary.config({
    cloud_name: config.cloudName,
    api_key: config.apiKey,
    api_secret: config.apiSecret,
  });

  const result = await cloudinary.uploader.destroy(publicId, {
    resource_type: "image",
    invalidate: true,
  });

  if (result.result !== "ok" && result.result !== "not found") {
    throw new Error(failureMessage);
  }
}

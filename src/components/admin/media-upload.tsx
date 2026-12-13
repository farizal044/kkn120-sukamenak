"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import {
  Film,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  Trash2,
  Upload,
} from "lucide-react";

import { Button } from "@/components/ui/button";

export type UploadedMedia = {
  secureUrl: string;
  cloudinaryId: string;
  type: "image" | "video";
};

type MediaUploadProps = {
  value: UploadedMedia | null;
  onChange: (value: UploadedMedia | null) => void;
  alt?: string;
  uploadEndpoint?:
    | "/api/upload"
    | "/api/upload/member-photo"
    | "/api/upload/page-background"
    | "/api/upload/content-cover?type=program"
    | "/api/upload/content-cover?type=activity"
    | "/api/upload/village?asset=cover"
    | "/api/upload/village?asset=potential"
    | "/api/upload/village?asset=farmer-group"
    | "/api/upload/village?asset=map-point";
  imageOnly?: boolean;
  imageOnlyLabel?: string;
  onUploadingChange?: (uploading: boolean) => void;
  disabled?: boolean;
};

type SignatureResponse = {
  signature?: string;
  timestamp?: number;
  apiKey?: string;
  cloudName?: string;
  folder?: string;
  publicId?: string;
  resourceType?: "auto" | "image";
  error?: string;
};

type CloudinaryResponse = {
  secure_url?: string;
  public_id?: string;
  resource_type?: string;
  error?: { message?: string };
};

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const MAX_VIDEO_SIZE = 100 * 1024 * 1024;

export function MediaUpload({
  value,
  onChange,
  alt = "Pratinjau media",
  uploadEndpoint = "/api/upload",
  imageOnly = false,
  imageOnlyLabel = "Pilih foto anggota",
  onUploadingChange,
  disabled = false,
}: MediaUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File) {
    setError(null);

    const isImage = file.type.startsWith("image/");
    const isVideo = file.type.startsWith("video/");
    if (!isImage && (imageOnly || !isVideo)) {
      setError(
        imageOnly
          ? "Hanya file gambar yang diizinkan."
          : "Hanya file gambar atau video yang diizinkan.",
      );
      return;
    }

    const isVideoFile = isVideo && !imageOnly;
    const maxSize = isVideoFile ? MAX_VIDEO_SIZE : MAX_IMAGE_SIZE;
    if (file.size > maxSize) {
      setError(
        isVideoFile
          ? "Ukuran video maksimal 100MB."
          : "Ukuran gambar maksimal 10MB.",
      );
      return;
    }

    setIsUploading(true);
    onUploadingChange?.(true);
    try {
      const signatureResponse = await fetch(uploadEndpoint, { method: "POST" });
      const signature = (await signatureResponse.json()) as SignatureResponse;

      if (!signatureResponse.ok) {
        throw new Error(signature.error ?? "Gagal mendapatkan signature upload.");
      }
      if (
        !signature.signature ||
        typeof signature.timestamp !== "number" ||
        !signature.apiKey ||
        !signature.cloudName ||
        !signature.folder ||
        (imageOnly && !signature.publicId)
      ) {
        throw new Error("Signature upload tidak lengkap.");
      }

      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", signature.apiKey);
      formData.append("timestamp", String(signature.timestamp));
      formData.append("signature", signature.signature);
      formData.append("folder", signature.folder);
      if (signature.publicId) {
        formData.append("public_id", signature.publicId);
      }

      const resourceType =
        signature.resourceType ?? (imageOnly ? "image" : "auto");
      const uploadUrl = `https://api.cloudinary.com/v1_1/${signature.cloudName}/${resourceType}/upload`;
      const uploadResponse = await fetch(uploadUrl, {
        method: "POST",
        body: formData,
      });
      const uploaded = (await uploadResponse.json()) as CloudinaryResponse;

      if (!uploadResponse.ok) {
        throw new Error(
          uploaded.error?.message ?? "Cloudinary menolak file tersebut.",
        );
      }
      if (!uploaded.secure_url || !uploaded.public_id) {
        throw new Error("Respons Cloudinary tidak lengkap.");
      }

      onChange({
        secureUrl: uploaded.secure_url,
        cloudinaryId: uploaded.public_id,
        type: uploaded.resource_type === "video" ? "video" : "image",
      });
      toast.success("Media berhasil diunggah.");
    } catch (uploadError) {
      const message =
        uploadError instanceof Error
          ? uploadError.message
          : "Upload media gagal.";
      setError(message);
      toast.error(message);
    } finally {
      setIsUploading(false);
      onUploadingChange?.(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  }

  return (
    <div className="space-y-3" aria-busy={isUploading}>
      {value ? (
        <div className="flex flex-col gap-3 rounded-xl border bg-bg-secondary p-3 sm:flex-row sm:items-center">
          {value.type === "video" ? (
            <video
              src={value.secureUrl}
              controls
              className="h-28 w-full rounded-lg bg-black sm:w-44"
            >
              <track kind="captions" />
            </video>
          ) : (
            <Image
              src={value.secureUrl}
              alt={alt}
              width={480}
              height={270}
              className="h-28 w-full rounded-lg object-cover sm:w-44"
            />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium uppercase tracking-wide text-text-muted">
              {isUploading
                ? "Mengunggah pengganti..."
                : `${value.type === "video" ? "Video" : "Gambar"} terunggah`}
            </p>
            <p className="mt-1 truncate text-sm text-text-main">
              {value.cloudinaryId || value.secureUrl}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => inputRef.current?.click()}
              disabled={isUploading || disabled}
            >
              <RefreshCw aria-hidden="true" />
              Ganti
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onChange(null)}
              disabled={isUploading || disabled}
            >
              <Trash2 className="text-destructive" aria-hidden="true" />
              Hapus
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={isUploading || disabled}
          className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed bg-bg-secondary px-6 py-8 text-center transition-colors hover:border-brand-copper hover:bg-brand-copper/5 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isUploading ? (
            <Loader2 className="size-6 animate-spin text-brand-copper" aria-hidden="true" />
          ) : (
            <Upload className="size-6 text-brand-copper" aria-hidden="true" />
          )}
          <span className="text-sm font-medium text-text-main">
            {isUploading
              ? "Mengunggah..."
              : imageOnly
                ? imageOnlyLabel
                : "Pilih file untuk diunggah"}
          </span>
          <span className="flex items-center gap-1 text-xs text-text-muted">
            {imageOnly ? (
              <ImageIcon className="size-3" aria-hidden="true" />
            ) : (
              <Film className="size-3" aria-hidden="true" />
            )}
            {imageOnly
              ? "Gambar maksimal 10MB"
              : "Gambar maks. 10MB · Video maks. 100MB"}
          </span>
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={imageOnly ? "image/*" : "image/*,video/*"}
        className="hidden"
        disabled={isUploading || disabled}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void handleFile(file);
        }}
      />

      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}

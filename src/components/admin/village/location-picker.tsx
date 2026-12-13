"use client";

import dynamic from "next/dynamic";
import { MapPin } from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";

const LocationPickerCanvas = dynamic(
  () => import("@/components/admin/village/location-picker-canvas"),
  {
    ssr: false,
    loading: () => <Skeleton className="h-72 w-full rounded-xl" />,
  },
);

type LocationPickerProps = {
  latitude: string;
  longitude: string;
  onChange: (latitude: string, longitude: string) => void;
  centerLatitude?: number | null;
  centerLongitude?: number | null;
  zoom?: number;
  hint?: string;
};

const INDONESIA_CENTER: [number, number] = [-2.5, 118];

export function LocationPicker({
  latitude,
  longitude,
  onChange,
  centerLatitude,
  centerLongitude,
  zoom = 13,
  hint = "Klik peta untuk memilih koordinat. Anda juga dapat mengisi latitude dan longitude secara manual.",
}: LocationPickerProps) {
  const parsedLatitude = latitude ? Number(latitude) : null;
  const parsedLongitude = longitude ? Number(longitude) : null;
  const hasPoint =
    parsedLatitude !== null &&
    parsedLongitude !== null &&
    Number.isFinite(parsedLatitude) &&
    Number.isFinite(parsedLongitude);
  const hasCenter =
    typeof centerLatitude === "number" &&
    typeof centerLongitude === "number" &&
    Number.isFinite(centerLatitude) &&
    Number.isFinite(centerLongitude);
  const center: [number, number] = hasCenter
    ? [centerLatitude, centerLongitude]
    : INDONESIA_CENTER;

  return (
    <div className="space-y-2">
      <LocationPickerCanvas
        latitude={hasPoint ? parsedLatitude : null}
        longitude={hasPoint ? parsedLongitude : null}
        center={center}
        zoom={hasCenter || hasPoint ? zoom : 5}
        onPick={(nextLatitude, nextLongitude) =>
          onChange(
            nextLatitude.toFixed(6),
            nextLongitude.toFixed(6),
          )
        }
      />
      <p className="flex items-start gap-1.5 text-xs text-text-muted">
        <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
        {hint}
      </p>
    </div>
  );
}

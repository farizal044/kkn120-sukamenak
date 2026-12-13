"use client";

import { useEffect } from "react";
import Image from "next/image";
import "leaflet/dist/leaflet.css";
import type { VillageMapCategory } from "@prisma/client";
import {
  CircleMarker,
  MapContainer,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";

import { VILLAGE_MAP_CATEGORY_COLORS, VILLAGE_MAP_CATEGORY_LABELS } from "@/lib/constants";

export type VillageMapPointData = {
  id: string;
  name: string;
  category: VillageMapCategory;
  description: string | null;
  address: string | null;
  latitude: number;
  longitude: number;
  imageUrl: string | null;
};

type VillageMapCanvasProps = {
  points: VillageMapPointData[];
  center: [number, number];
  zoom: number;
};

function FitBounds({ points }: { points: VillageMapPointData[] }) {
  const map = useMap();

  useEffect(() => {
    if (points.length === 0) return;

    if (points.length === 1) {
      map.flyTo([points[0].latitude, points[0].longitude], 15, {
        duration: 0.6,
      });
      return;
    }

    const bounds = points.map(
      (point) => [point.latitude, point.longitude] as [number, number],
    );
    map.flyToBounds(bounds, {
      padding: [40, 40],
      maxZoom: 15,
      duration: 0.6,
    });
  }, [map, points]);

  return null;
}

export default function VillageMapCanvas({
  points,
  center,
  zoom,
}: VillageMapCanvasProps) {
  return (
    <div className="overflow-hidden rounded-xl border">
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={false}
        className="h-[380px] w-full sm:h-[460px]"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds points={points} />
        {points.map((point) => {
          const color = VILLAGE_MAP_CATEGORY_COLORS[point.category];
          return (
            <CircleMarker
              key={point.id}
              center={[point.latitude, point.longitude]}
              radius={9}
              pathOptions={{
                color: "#ffffff",
                weight: 2,
                fillColor: color,
                fillOpacity: 1,
              }}
            >
              <Popup minWidth={220} maxWidth={300}>
                <div className="space-y-2">
                  {point.imageUrl ? (
                    <Image
                      src={point.imageUrl}
                      alt={`Foto ${point.name}`}
                      width={280}
                      height={150}
                      className="h-32 w-full rounded-md object-cover"
                    />
                  ) : null}
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-brand-slate/70">
                      {VILLAGE_MAP_CATEGORY_LABELS[point.category]}
                    </p>
                    <p className="text-sm font-semibold text-text-main">
                      {point.name}
                    </p>
                  </div>
                  {point.address ? (
                    <p className="text-xs text-text-muted">{point.address}</p>
                  ) : null}
                  {point.description ? (
                    <p className="text-xs leading-relaxed text-text-muted">
                      {point.description}
                    </p>
                  ) : null}
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
}

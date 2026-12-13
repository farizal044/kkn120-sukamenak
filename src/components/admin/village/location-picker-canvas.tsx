"use client";

import { useEffect } from "react";
import "leaflet/dist/leaflet.css";
import {
  CircleMarker,
  MapContainer,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";

type LocationPickerCanvasProps = {
  latitude: number | null;
  longitude: number | null;
  center: [number, number];
  zoom: number;
  onPick: (latitude: number, longitude: number) => void;
};

function ClickHandler({
  onPick,
}: {
  onPick: (latitude: number, longitude: number) => void;
}) {
  useMapEvents({
    click(event) {
      onPick(event.latlng.lat, event.latlng.lng);
    },
  });
  return null;
}

function Recenter({
  latitude,
  longitude,
  zoom,
}: {
  latitude: number;
  longitude: number;
  zoom: number;
}) {
  const map = useMap();
  useEffect(() => {
    map.setView([latitude, longitude], zoom);
  }, [latitude, longitude, map, zoom]);
  return null;
}

export default function LocationPickerCanvas({
  latitude,
  longitude,
  center,
  zoom,
  onPick,
}: LocationPickerCanvasProps) {
  const hasPoint = latitude !== null && longitude !== null;

  return (
    <div className="overflow-hidden rounded-xl border">
      <MapContainer
        center={hasPoint ? [latitude, longitude] : center}
        zoom={zoom}
        scrollWheelZoom={false}
        className="h-72 w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClickHandler onPick={onPick} />
        {hasPoint ? (
          <>
            <Recenter latitude={latitude} longitude={longitude} zoom={zoom} />
            <CircleMarker
              center={[latitude, longitude]}
              radius={9}
              pathOptions={{
                color: "#2B4C59",
                fillColor: "#C89D7E",
                fillOpacity: 1,
                weight: 3,
              }}
            />
          </>
        ) : null}
      </MapContainer>
    </div>
  );
}

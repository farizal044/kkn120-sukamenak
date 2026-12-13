"use client";

import dynamic from "next/dynamic";

import { Skeleton } from "@/components/ui/skeleton";
import type { VillageMapPointData } from "@/components/public/village/village-map-canvas";

const VillageMapCanvas = dynamic(
  () => import("@/components/public/village/village-map-canvas"),
  {
    ssr: false,
    loading: () => (
      <Skeleton className="h-[380px] w-full rounded-xl sm:h-[460px]" />
    ),
  },
);

type VillageMapProps = {
  points: VillageMapPointData[];
  center: [number, number];
  zoom: number;
};

export function VillageMap(props: VillageMapProps) {
  return <VillageMapCanvas {...props} />;
}

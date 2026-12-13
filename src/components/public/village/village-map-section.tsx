"use client";

import { useMemo, useState } from "react";
import type { VillageMapCategory } from "@prisma/client";
import { MapPin, MapPinned } from "lucide-react";

import {
  VillageMap,
} from "@/components/public/village/village-map";
import type { VillageMapPointData } from "@/components/public/village/village-map-canvas";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import {
  VILLAGE_MAP_CATEGORY_COLORS,
  VILLAGE_MAP_CATEGORY_LABELS,
} from "@/lib/constants";
import { cn } from "@/lib/utils";

type VillageMapSectionProps = {
  points: VillageMapPointData[];
  center: [number, number];
  zoom: number;
};

type FilterValue = "ALL" | VillageMapCategory;

export function VillageMapSection({
  points,
  center,
  zoom,
}: VillageMapSectionProps) {
  const [filter, setFilter] = useState<FilterValue>("ALL");

  const categories = useMemo(() => {
    const counts = new Map<VillageMapCategory, number>();
    for (const point of points) {
      counts.set(point.category, (counts.get(point.category) ?? 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) =>
      VILLAGE_MAP_CATEGORY_LABELS[a[0]].localeCompare(
        VILLAGE_MAP_CATEGORY_LABELS[b[0]],
        "id",
      ),
    );
  }, [points]);

  const filteredPoints = useMemo(
    () =>
      filter === "ALL"
        ? points
        : points.filter((point) => point.category === filter),
    [filter, points],
  );

  if (points.length === 0) {
    return (
      <EmptyState
        icon={MapPinned}
        title="Peta desa belum tersedia"
        description="Titik lokasi akan tampil di sini setelah admin menambahkannya."
      />
    );
  }

  return (
    <div className="space-y-4">
      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="Filter kategori lokasi pada peta"
      >
        <button
          type="button"
          onClick={() => setFilter("ALL")}
          aria-pressed={filter === "ALL"}
          className={cn(
            "inline-flex min-h-9 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            filter === "ALL"
              ? "border-brand-slate bg-brand-slate text-white"
              : "border-border bg-card text-text-muted hover:border-brand-copper/50 hover:text-text-main",
          )}
        >
          Semua
          <span className="rounded-full bg-black/10 px-1.5 py-0.5 text-[0.65rem] font-semibold">
            {points.length}
          </span>
        </button>
        {categories.map(([category, count]) => (
          <button
            key={category}
            type="button"
            onClick={() => setFilter(category)}
            aria-pressed={filter === category}
            className={cn(
              "inline-flex min-h-9 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
              filter === category
                ? "border-brand-slate bg-brand-slate text-white"
                : "border-border bg-card text-text-muted hover:border-brand-copper/50 hover:text-text-main",
            )}
          >
            <span
              className="size-2.5 rounded-full"
              style={{ backgroundColor: VILLAGE_MAP_CATEGORY_COLORS[category] }}
              aria-hidden="true"
            />
            {VILLAGE_MAP_CATEGORY_LABELS[category]}
            <span className="rounded-full bg-black/10 px-1.5 py-0.5 text-[0.65rem] font-semibold">
              {count}
            </span>
          </button>
        ))}
      </div>

      <VillageMap points={filteredPoints} center={center} zoom={zoom} />

      <ul className="grid gap-3 sm:grid-cols-2">
        {filteredPoints.map((point) => (
          <li
            key={point.id}
            className="flex gap-3 rounded-xl border bg-card p-4"
          >
            <span
              className="mt-1 flex size-9 shrink-0 items-center justify-center rounded-full text-white"
              style={{
                backgroundColor: VILLAGE_MAP_CATEGORY_COLORS[point.category],
              }}
              aria-hidden="true"
            >
              <MapPin className="size-4" />
            </span>
            <div className="min-w-0 space-y-1">
              <p className="font-medium text-text-main">{point.name}</p>
              <Badge
                variant="outline"
                className="border-border bg-bg-secondary text-text-muted"
              >
                {VILLAGE_MAP_CATEGORY_LABELS[point.category]}
              </Badge>
              {point.address ? (
                <p className="text-sm text-text-muted">{point.address}</p>
              ) : null}
              {point.description ? (
                <p className="text-sm leading-relaxed text-text-muted">
                  {point.description}
                </p>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

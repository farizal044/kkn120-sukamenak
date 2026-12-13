import Image from "next/image";
import type { VillagePotentialCategory } from "@prisma/client";
import { Sprout } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { VILLAGE_POTENTIAL_CATEGORY_LABELS } from "@/lib/constants";

export type VillagePotentialCardData = {
  id: string;
  title: string;
  category: VillagePotentialCategory;
  description: string;
  commodities: string[];
  landAreaHectare?: number | null;
  farmerCount?: number | null;
  imageUrl: string | null;
};

export function VillagePotentialCard({
  potential,
}: {
  potential: VillagePotentialCardData;
}) {
  return (
    <Card className="flex h-full flex-col overflow-hidden shadow-sm">
      <div className="relative aspect-[16/9] bg-bg-secondary">
        {potential.imageUrl ? (
          <Image
            src={potential.imageUrl}
            alt={`Foto potensi ${potential.title}`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
          />
        ) : (
          <div
            className="flex h-full items-center justify-center text-brand-slate/40"
            aria-hidden="true"
          >
            <Sprout className="size-9" />
          </div>
        )}
      </div>
      <CardContent className="flex flex-1 flex-col gap-3 p-5">
        <Badge
          variant="outline"
          className="w-fit border-brand-copper/30 bg-brand-copper/10 text-[#8a5f40]"
        >
          {VILLAGE_POTENTIAL_CATEGORY_LABELS[potential.category]}
        </Badge>
        <div className="space-y-2">
          <h3 className="font-heading text-xl leading-snug text-text-main">
            {potential.title}
          </h3>
          <p className="line-clamp-3 text-sm leading-relaxed text-text-muted">
            {potential.description}
          </p>
        </div>

        {potential.commodities.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {potential.commodities.map((commodity) => (
              <span
                key={commodity}
                className="rounded-full bg-bg-secondary px-2.5 py-1 text-xs text-text-muted"
              >
                {commodity}
              </span>
            ))}
          </div>
        ) : null}

        {potential.landAreaHectare !== null &&
        potential.landAreaHectare !== undefined ? (
          <p className="mt-auto border-t pt-3 text-xs text-text-muted">
            Luas lahan:{" "}
            <span className="font-medium text-text-main">
              {potential.landAreaHectare.toLocaleString("id-ID")} ha
            </span>
            {potential.farmerCount !== null &&
            potential.farmerCount !== undefined ? (
              <>
                {" "}
                · Petani:{" "}
                <span className="font-medium text-text-main">
                  {potential.farmerCount.toLocaleString("id-ID")}
                </span>
              </>
            ) : null}
          </p>
        ) : potential.farmerCount !== null &&
          potential.farmerCount !== undefined ? (
          <p className="mt-auto border-t pt-3 text-xs text-text-muted">
            Petani:{" "}
            <span className="font-medium text-text-main">
              {potential.farmerCount.toLocaleString("id-ID")}
            </span>
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}

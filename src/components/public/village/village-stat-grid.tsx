import type { VillageStatisticCategory } from "@prisma/client";

import {
  VILLAGE_STATISTIC_CATEGORY_LABELS,
  VILLAGE_STATISTIC_CATEGORY_OPTIONS,
} from "@/lib/constants";

export type VillageStatisticData = {
  id: string;
  label: string;
  value: string;
  unit: string | null;
  category: VillageStatisticCategory;
};

type VillageStatGridProps = {
  statistics: VillageStatisticData[];
};

export function VillageStatGrid({ statistics }: VillageStatGridProps) {
  const groups = VILLAGE_STATISTIC_CATEGORY_OPTIONS.map((category) => ({
    category,
    items: statistics.filter((stat) => stat.category === category),
  })).filter((group) => group.items.length > 0);

  return (
    <div className="space-y-8">
      {groups.map((group) => (
        <div key={group.category} className="space-y-3">
          <h3 className="text-xs font-medium uppercase tracking-[0.18em] text-text-muted">
            {VILLAGE_STATISTIC_CATEGORY_LABELS[group.category]}
          </h3>
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {group.items.map((stat) => (
              <div
                key={stat.id}
                className="rounded-xl border bg-bg-secondary p-5"
              >
                <dt className="text-xs font-medium uppercase tracking-[0.16em] text-text-muted">
                  {stat.label}
                </dt>
                <dd className="mt-1 font-heading text-2xl text-text-main">
                  {stat.value}
                  {stat.unit ? (
                    <span className="ml-1 text-sm font-normal text-text-muted">
                      {stat.unit}
                    </span>
                  ) : null}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}

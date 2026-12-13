import { MapPin, Phone, Sprout, UserRound, UsersRound } from "lucide-react";

export type FarmerGroupCardData = {
  id: string;
  name: string;
  leader: string | null;
  memberCount: number | null;
  commodities: string[];
  landAreaHectare: number | null;
  address: string | null;
  phone: string | null;
  latitude: number | null;
  longitude: number | null;
};

export function FarmerGroupCard({ group }: { group: FarmerGroupCardData }) {
  const hasCoordinates =
    group.latitude !== null && group.longitude !== null;

  return (
    <article className="flex h-full flex-col gap-3 rounded-xl border bg-card p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-gold/25 text-brand-slate">
          <UsersRound className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h3 className="font-heading text-lg leading-snug text-text-main">
            {group.name}
          </h3>
          {group.leader ? (
            <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-text-muted">
              <UserRound className="size-3.5" aria-hidden="true" />
              Ketua: {group.leader}
            </p>
          ) : null}
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-2 text-sm">
        <div>
          <dt className="text-xs text-text-muted">Anggota</dt>
          <dd className="font-medium text-text-main">
            {group.memberCount !== null
              ? group.memberCount.toLocaleString("id-ID")
              : "-"}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-text-muted">Luas lahan</dt>
          <dd className="font-medium text-text-main">
            {group.landAreaHectare !== null
              ? `${group.landAreaHectare.toLocaleString("id-ID")} ha`
              : "-"}
          </dd>
        </div>
      </dl>

      {group.commodities.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {group.commodities.map((commodity) => (
            <span
              key={commodity}
              className="inline-flex items-center gap-1 rounded-full bg-bg-secondary px-2.5 py-1 text-xs text-text-muted"
            >
              <Sprout className="size-3" aria-hidden="true" />
              {commodity}
            </span>
          ))}
        </div>
      ) : null}

      <div className="mt-auto space-y-1 border-t pt-3 text-xs text-text-muted">
        {group.address ? (
          <p className="flex items-start gap-1.5">
            <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            {group.address}
          </p>
        ) : null}
        {group.phone ? (
          <p className="flex items-center gap-1.5">
            <Phone className="size-3.5" aria-hidden="true" />
            {group.phone}
          </p>
        ) : null}
        {hasCoordinates ? (
          <p className="font-mono text-[0.7rem] text-text-muted">
            {group.latitude!.toFixed(5)}, {group.longitude!.toFixed(5)}
          </p>
        ) : null}
      </div>
    </article>
  );
}

"use client";

import Image from "next/image";
import {
  Eye,
  MapPin,
  Phone,
  Sprout,
  UserRound,
  UsersRound,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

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
  imageUrl: string | null;
};

function formatNumber(value: number | null) {
  return value !== null ? value.toLocaleString("id-ID") : "-";
}

export function FarmerGroupCard({ group }: { group: FarmerGroupCardData }) {
  const hasCoordinates =
    group.latitude !== null && group.longitude !== null;

  return (
    <Dialog>
      <article className="flex h-full flex-col overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="relative aspect-[16/9] bg-bg-secondary">
          {group.imageUrl ? (
            <Image
              src={group.imageUrl}
              alt={`Foto kelompok tani ${group.name}`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover"
            />
          ) : (
            <div
              className="flex h-full items-center justify-center text-brand-slate/40"
              aria-hidden="true"
            >
              <UsersRound className="size-9" />
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-3 p-5">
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
                {formatNumber(group.memberCount)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-text-muted">Luas lahan</dt>
              <dd className="font-medium text-text-main">
                {group.landAreaHectare !== null
                  ? `${formatNumber(group.landAreaHectare)} ha`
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

          <div className="mt-auto space-y-3">
            {group.address || group.phone || hasCoordinates ? (
              <div className="space-y-1 border-t pt-3 text-xs text-text-muted">
                {group.address ? (
                  <p className="flex items-start gap-1.5">
                    <MapPin
                      className="mt-0.5 size-3.5 shrink-0"
                      aria-hidden="true"
                    />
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
            ) : null}

            <DialogTrigger asChild>
              <Button type="button" variant="outline" size="sm" className="w-full">
                <Eye aria-hidden="true" />
                Lihat Detail
              </Button>
            </DialogTrigger>
          </div>
        </div>
      </article>

      <DialogContent className="max-h-[90vh] gap-0 overflow-y-auto p-0 sm:max-w-2xl [&>button]:rounded-full [&>button]:bg-background/90 [&>button]:p-1.5 [&>button]:shadow-sm">
        <div className="relative aspect-[16/9] overflow-hidden rounded-t-lg bg-bg-secondary">
          {group.imageUrl ? (
            <Image
              src={group.imageUrl}
              alt={`Foto kelompok tani ${group.name}`}
              fill
              sizes="(max-width: 640px) 100vw, 672px"
              className="object-cover"
            />
          ) : (
            <div
              className="flex h-full items-center justify-center text-brand-slate/40"
              aria-hidden="true"
            >
              <UsersRound className="size-12" />
            </div>
          )}
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          <DialogHeader className="pr-8 text-left">
            <DialogTitle className="font-heading text-2xl text-text-main">
              {group.name}
            </DialogTitle>
            <DialogDescription>
              {group.leader
                ? `Diketuai oleh ${group.leader}`
                : "Kelompok tani desa Sukamenak"}
            </DialogDescription>
          </DialogHeader>

          <dl className="grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs text-text-muted">Jumlah anggota</dt>
              <dd className="mt-0.5 font-medium text-text-main">
                {formatNumber(group.memberCount)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-text-muted">Luas lahan</dt>
              <dd className="mt-0.5 font-medium text-text-main">
                {group.landAreaHectare !== null
                  ? `${formatNumber(group.landAreaHectare)} ha`
                  : "-"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-text-muted">Ketua</dt>
              <dd className="mt-0.5 font-medium text-text-main">
                {group.leader ?? "-"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-text-muted">Telepon</dt>
              <dd className="mt-0.5 font-medium text-text-main">
                {group.phone ?? "-"}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-text-muted">Alamat</dt>
              <dd className="mt-0.5 font-medium text-text-main">
                {group.address ?? "-"}
              </dd>
            </div>
          </dl>

          {group.commodities.length > 0 ? (
            <div className="space-y-2">
              <p className="text-xs text-text-muted">Komoditas</p>
              <div className="flex flex-wrap gap-1.5">
                {group.commodities.map((commodity) => (
                  <span
                    key={commodity}
                    className="inline-flex items-center gap-1 rounded-full bg-bg-secondary px-3 py-1 text-sm text-text-muted"
                  >
                    <Sprout className="size-3.5" aria-hidden="true" />
                    {commodity}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          <div className="rounded-lg border bg-bg-secondary p-4 text-sm">
            <p className="text-xs text-text-muted">Koordinat lokasi</p>
            {hasCoordinates ? (
              <a
                href={`https://www.openstreetmap.org/?mlat=${group.latitude}&mlon=${group.longitude}#map=16/${group.latitude}/${group.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center gap-1.5 font-medium text-brand-slate underline-offset-4 hover:underline"
              >
                <MapPin className="size-4" aria-hidden="true" />
                {group.latitude!.toFixed(5)}, {group.longitude!.toFixed(5)}
              </a>
            ) : (
              <p className="mt-1 font-medium text-text-main">
                Koordinat belum tersedia
              </p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

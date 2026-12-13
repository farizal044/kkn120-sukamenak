import type { Metadata } from "next";
import Image from "next/image";
import type { ReactNode } from "react";
import {
  BookOpen,
  Camera,
  Mail,
  MapPin,
  MapPinned,
  MessageCircle,
  Phone,
  Play,
  Sprout,
  UsersRound,
} from "lucide-react";

import { Reveal } from "@/components/motion/reveal";
import { PageHero } from "@/components/public/page-hero";
import { FarmerGroupCard } from "@/components/public/village/farmer-group-card";
import { VillageMapSection } from "@/components/public/village/village-map-section";
import { VillagePotentialCard } from "@/components/public/village/village-potential-card";
import { VillageStatGrid } from "@/components/public/village/village-stat-grid";
import { EmptyState } from "@/components/shared/empty-state";
import { SectionHeading } from "@/components/shared/section-heading";
import {
  getVillageFarmerGroups,
  getVillageMapPoints,
  getVillagePotentials,
  getVillageProfile,
  getVillageSections,
  getVillageSources,
  getVillageStatistics,
} from "@/server/queries/village";

export const metadata: Metadata = {
  title: "Profil Desa",
  description:
    "Profil desa, statistik, peta interaktif, potensi pertanian, dan sumber data.",
};
export const dynamic = "force-dynamic";

const INDONESIA_CENTER: [number, number] = [-2.5, 118];

function formatNumber(value: number | null | undefined): string | null {
  if (value === null || value === undefined) return null;
  return new Intl.NumberFormat("id-ID").format(value);
}

function Section({
  id,
  children,
}: {
  id: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-28 space-y-6">
      {children}
    </section>
  );
}

export default async function ProfilDesaPage() {
  const [
    profile,
    sections,
    statistics,
    potentials,
    farmerGroups,
    mapPoints,
    sources,
  ] = await Promise.all([
    getVillageProfile(),
    getVillageSections(),
    getVillageStatistics(),
    getVillagePotentials(),
    getVillageFarmerGroups(),
    getVillageMapPoints(),
    getVillageSources(),
  ]);

  if (!profile) {
    return (
      <>
        <PageHero pageKey="profil-desa" />
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <EmptyState
            icon={MapPin}
            title="Konten profil desa belum tersedia"
            description="Informasi desa akan tampil setelah admin melengkapi profil desa melalui panel admin."
          />
        </div>
      </>
    );
  }

  const hasStatistics = statistics.length > 0;
  const hasMap = mapPoints.length > 0;
  const hasPotentials = potentials.length > 0;
  const hasFarmerGroups = farmerGroups.length > 0;
  const hasSections = sections.length > 0;
  const hasSources = sources.length > 0 || Boolean(profile.sourceNotes);
  const hasBoundaries =
    profile.boundaryNorth ||
    profile.boundaryEast ||
    profile.boundarySouth ||
    profile.boundaryWest;
  const hasContact =
    profile.address ||
    profile.phone ||
    profile.email ||
    profile.instagramUrl ||
    profile.facebookUrl ||
    profile.youtubeUrl;

  const facts = [
    {
      label: "Luas wilayah",
      value:
        profile.areaHectare !== null
          ? `${formatNumber(profile.areaHectare)} ha`
          : null,
    },
    {
      label: "Jumlah penduduk",
      value:
        profile.population !== null
          ? `${formatNumber(profile.population)} jiwa`
          : null,
    },
    {
      label: "Kepala keluarga",
      value:
        profile.households !== null
          ? `${formatNumber(profile.households)} KK`
          : null,
    },
    {
      label: "Administrasi",
      value:
        profile.rwCount !== null || profile.rtCount !== null
          ? `${profile.rwCount ?? "-"} RW · ${profile.rtCount ?? "-"} RT`
          : null,
    },
    {
      label: "Dusun",
      value:
        profile.hamlets.length > 0 ? profile.hamlets.join(", ") : null,
    },
    {
      label: "Titik peta",
      value: hasMap ? `${formatNumber(mapPoints.length)} lokasi` : null,
    },
  ].filter((fact) => Boolean(fact.value));

  const boundaryItems = [
    { label: "Utara", value: profile.boundaryNorth },
    { label: "Timur", value: profile.boundaryEast },
    { label: "Selatan", value: profile.boundarySouth },
    { label: "Barat", value: profile.boundaryWest },
  ].filter((item) => Boolean(item.value));

  const navItems = [
    { href: "#profil-ringkasan", label: "Ringkasan", show: true },
    { href: "#profil-statistik", label: "Data", show: hasStatistics },
    { href: "#profil-peta", label: "Peta", show: hasMap },
    { href: "#profil-potensi", label: "Potensi", show: hasPotentials },
    {
      href: "#profil-kelompok-tani",
      label: "Kelompok Tani",
      show: hasFarmerGroups,
    },
    { href: "#profil-narasi", label: "Narasi", show: hasSections },
    { href: "#profil-kontak", label: "Kontak", show: Boolean(hasContact) },
    { href: "#profil-sumber", label: "Sumber", show: hasSources },
  ].filter((item) => item.show);

  const mapCenter: [number, number] =
    profile.latitude !== null && profile.longitude !== null
      ? [profile.latitude, profile.longitude]
      : INDONESIA_CENTER;

  return (
    <>
      <PageHero pageKey="profil-desa">
        <nav aria-label="Bagian profil desa" className="flex flex-wrap gap-2">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="inline-flex min-h-9 items-center rounded-full border border-brand-slate/20 bg-white/80 px-3 py-1.5 text-xs font-medium text-brand-slate transition-colors hover:border-brand-copper hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-slate focus-visible:ring-offset-2"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </PageHero>

      <div className="mx-auto w-full max-w-6xl space-y-14 px-4 py-14 sm:px-6 lg:px-8">
        <Section id="profil-ringkasan">
          <Reveal>
            <SectionHeading
              eyebrow="Sekilas Desa"
              title={profile.name}
              description={profile.tagline ?? undefined}
            />
          </Reveal>

          <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
            <Reveal delay={0.05}>
              <div className="space-y-4 rounded-xl border bg-bg-secondary p-6 text-sm leading-relaxed text-text-muted sm:p-8 sm:text-base">
                <p>{profile.summary}</p>
                {profile.history ? (
                  <p className="border-t pt-4">{profile.history}</p>
                ) : null}
                {profile.vision ? (
                  <div className="border-t pt-4">
                    <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-muted">
                      Visi
                    </p>
                    <p className="mt-1 text-text-main">{profile.vision}</p>
                  </div>
                ) : null}
                {profile.mission.length > 0 ? (
                  <div className="border-t pt-4">
                    <p className="text-xs font-medium uppercase tracking-[0.18em] text-text-muted">
                      Misi
                    </p>
                    <ol className="mt-2 list-decimal space-y-1 pl-5">
                      {profile.mission.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ol>
                  </div>
                ) : null}
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="space-y-4">
                {profile.coverUrl ? (
                  <div className="relative aspect-[4/3] overflow-hidden rounded-xl border bg-bg-secondary">
                    <Image
                      src={profile.coverUrl}
                      alt={`Foto ${profile.name}`}
                      fill
                      sizes="(max-width: 1024px) 100vw, 35vw"
                      className="object-cover"
                    />
                  </div>
                ) : null}

                {facts.length > 0 ? (
                  <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
                    {facts.map((fact) => (
                      <div
                        key={fact.label}
                        className="rounded-xl border bg-card p-4"
                      >
                        <dt className="text-xs font-medium uppercase tracking-[0.16em] text-text-muted">
                          {fact.label}
                        </dt>
                        <dd className="mt-1 break-words font-heading text-lg text-text-main">
                          {fact.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
              </div>
            </Reveal>
          </div>

          {hasBoundaries ? (
            <Reveal delay={0.15}>
              <div className="rounded-xl border p-5">
                <h3 className="text-xs font-medium uppercase tracking-[0.18em] text-text-muted">
                  Batas Wilayah
                </h3>
                <dl className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {boundaryItems.map((item) => (
                    <div key={item.label}>
                      <dt className="text-xs text-text-muted">{item.label}</dt>
                      <dd className="mt-0.5 text-sm font-medium text-text-main">
                        {item.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </Reveal>
          ) : null}
        </Section>

        {hasStatistics ? (
          <Section id="profil-statistik">
            <Reveal>
              <SectionHeading
                eyebrow="Data Ringkas"
                title="Statistik Desa"
                description="Angka ringkas yang dikelola admin dan dipublikasikan untuk umum."
              />
            </Reveal>
            <Reveal delay={0.05}>
              <VillageStatGrid statistics={statistics} />
            </Reveal>
          </Section>
        ) : null}

        {hasMap ? (
          <Section id="profil-peta">
            <Reveal>
              <SectionHeading
                eyebrow="Peta Interaktif"
                title="Lokasi Penting Desa"
                description="Telusuri kantor desa, fasilitas umum, dan lokasi potensi melalui peta."
              />
            </Reveal>
            <Reveal delay={0.05}>
              <VillageMapSection
                points={mapPoints}
                center={mapCenter}
                zoom={profile.latitude !== null ? profile.defaultZoom : 5}
              />
            </Reveal>
          </Section>
        ) : null}

        {hasPotentials ? (
          <Section id="profil-potensi">
            <Reveal>
              <SectionHeading
                eyebrow="Potensi"
                title="Potensi Desa"
                description="Sektor pertanian, perkebunan, UMKM, dan potensi lain yang dikembangkan desa."
              />
            </Reveal>
            <div className="grid auto-rows-fr gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {potentials.map((potential, index) => (
                <Reveal
                  key={potential.id}
                  delay={index * 0.05}
                  className="h-full"
                >
                  <VillagePotentialCard potential={potential} />
                </Reveal>
              ))}
            </div>
          </Section>
        ) : null}

        {hasFarmerGroups ? (
          <Section id="profil-kelompok-tani">
            <Reveal>
              <SectionHeading
                eyebrow="Pertanian"
                title="Kelompok Tani"
                description="Kelompok tani yang aktif mengelola lahan dan komoditas desa."
              />
            </Reveal>
            <div className="grid auto-rows-fr gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {farmerGroups.map((group, index) => (
                <Reveal key={group.id} delay={index * 0.05} className="h-full">
                  <FarmerGroupCard group={group} />
                </Reveal>
              ))}
            </div>
            <Reveal delay={0.1}>
              <p className="flex items-start gap-2 text-sm text-text-muted">
                <UsersRound
                  className="mt-0.5 size-4 shrink-0"
                  aria-hidden="true"
                />
                Data kelompok tani ditampilkan sesuai informasi yang
                dipublikasikan admin desa.
              </p>
            </Reveal>
          </Section>
        ) : null}

        {hasSections ? (
          <Section id="profil-narasi">
            <Reveal>
              <SectionHeading
                eyebrow="Narasi"
                title="Profil Lengkap"
                description="Catatan naratif mengenai wilayah, sejarah, dan kondisi desa."
              />
            </Reveal>
            <div className="space-y-10">
              {sections.map((section, index) => (
                <Reveal
                  key={section.id}
                  delay={index * 0.05}
                >
                  <article className="space-y-3">
                    <h3 className="font-heading text-2xl text-text-main">
                      {section.title}
                    </h3>
                    <div className="space-y-3 text-sm leading-relaxed text-text-muted sm:text-base">
                      {section.content
                        .split(/\r?\n/)
                        .map((paragraph) => paragraph.trim())
                        .filter(Boolean)
                        .map((paragraph, paragraphIndex) => (
                          <p key={paragraphIndex}>{paragraph}</p>
                        ))}
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </Section>
        ) : null}

        {hasContact ? (
          <Section id="profil-kontak">
            <Reveal>
              <SectionHeading
                eyebrow="Kontak"
                title="Hubungi Desa"
                description="Kanal resmi untuk informasi dan koordinasi dengan pemerintah desa."
              />
            </Reveal>
            <Reveal delay={0.05}>
              <div className="grid gap-4 rounded-xl border bg-bg-secondary p-6 sm:grid-cols-2 lg:grid-cols-3">
                {profile.address ? (
                  <p className="flex items-start gap-2 text-sm text-text-main">
                    <MapPinned
                      className="mt-0.5 size-4 shrink-0 text-brand-slate"
                      aria-hidden="true"
                    />
                    {profile.address}
                  </p>
                ) : null}
                {profile.phone ? (
                  <a
                    href={`tel:${profile.phone}`}
                    className="flex items-center gap-2 text-sm font-medium text-brand-slate underline-offset-4 hover:underline"
                  >
                    <Phone className="size-4" aria-hidden="true" />
                    {profile.phone}
                  </a>
                ) : null}
                {profile.email ? (
                  <a
                    href={`mailto:${profile.email}`}
                    className="flex items-center gap-2 text-sm font-medium text-brand-slate underline-offset-4 hover:underline"
                  >
                    <Mail className="size-4" aria-hidden="true" />
                    {profile.email}
                  </a>
                ) : null}
                {profile.instagramUrl ? (
                  <a
                    href={profile.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm font-medium text-brand-slate underline-offset-4 hover:underline"
                  >
                    <Camera className="size-4" aria-hidden="true" />
                    Instagram
                  </a>
                ) : null}
                {profile.facebookUrl ? (
                  <a
                    href={profile.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm font-medium text-brand-slate underline-offset-4 hover:underline"
                  >
                    <MessageCircle className="size-4" aria-hidden="true" />
                    Facebook
                  </a>
                ) : null}
                {profile.youtubeUrl ? (
                  <a
                    href={profile.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm font-medium text-brand-slate underline-offset-4 hover:underline"
                  >
                    <Play className="size-4" aria-hidden="true" />
                    YouTube
                  </a>
                ) : null}
              </div>
            </Reveal>
          </Section>
        ) : null}

        {hasSources ? (
          <Section id="profil-sumber">
            <Reveal>
              <section
                aria-labelledby="village-sources-title"
                className="rounded-xl border border-brand-copper/30 bg-brand-copper/10 p-5"
              >
                <div className="flex items-start gap-3">
                  <BookOpen
                    className="mt-1 size-5 shrink-0 text-brand-slate"
                    aria-hidden="true"
                  />
                  <div className="space-y-3">
                    <h2
                      id="village-sources-title"
                      className="font-heading text-xl text-text-main"
                    >
                      Sumber dan catatan data
                    </h2>
                    {profile.sourceNotes ? (
                      <p className="text-sm leading-relaxed text-text-muted">
                        {profile.sourceNotes}
                      </p>
                    ) : null}
                    {sources.length > 0 ? (
                      <ul className="space-y-2 text-sm">
                        {sources.map((source) => (
                          <li key={source.id}>
                            <a
                              href={source.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-11 items-center gap-1 font-medium text-brand-slate underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-slate focus-visible:ring-offset-2"
                            >
                              {source.title}
                              {source.publishedAt ? ` (${source.publishedAt})` : ""}
                            </a>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </div>
              </section>
            </Reveal>
          </Section>
        ) : null}

        {!hasStatistics &&
        !hasMap &&
        !hasPotentials &&
        !hasFarmerGroups &&
        !hasSections ? (
          <EmptyState
            icon={Sprout}
            title="Konten tambahan belum tersedia"
            description="Statistik, peta, potensi, dan kelompok tani akan tampil setelah admin menambahkannya."
          />
        ) : null}
      </div>
    </>
  );
}

import type { Metadata } from "next";
import { BookOpen, MapPin } from "lucide-react";

import { PageHero } from "@/components/public/page-hero";
import { Reveal } from "@/components/motion/reveal";
import { EmptyState } from "@/components/shared/empty-state";
import { villageProfile, hasProfileContent } from "@/content/profile";
import { siteConfig } from "@/content/site";

export const metadata: Metadata = {
  title: "Profil Desa",
  description:
    "Profil Desa Sukamenak sebagai lokasi pelaksanaan KKN Sukamenak 120.",
};

export default function ProfilDesaPage() {
  return (
    <>
      <PageHero
        eyebrow="Profil"
        title={`Profil ${siteConfig.village}`}
        description="Gambaran umum desa yang menjadi lokasi pelaksanaan KKN Sukamenak 120."
      />

      <div className="mx-auto w-full max-w-6xl space-y-10 px-4 py-14 sm:px-6 lg:px-8">
        {villageProfile.facts.length > 0 ? (
          <Reveal>
            <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {villageProfile.facts.map((fact) => (
                <div key={fact.label} className="rounded-xl border bg-bg-secondary p-5">
                  <dt className="text-xs font-medium uppercase tracking-[0.18em] text-text-muted">
                    {fact.label}
                  </dt>
                  <dd className="mt-1 font-heading text-lg text-text-main">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        ) : null}

        {hasProfileContent(villageProfile) ? (
          <div className="space-y-10">
            {villageProfile.sections.map((section, index) => (
              <Reveal key={section.title} delay={index * 0.05}>
                <article className="space-y-3">
                  <h2 className="font-heading text-2xl text-text-main">
                    {section.title}
                  </h2>
                  <div className="space-y-3 text-sm leading-relaxed text-text-muted sm:text-base">
                    {section.paragraphs.map((paragraph, paragraphIndex) => (
                      <p key={paragraphIndex}>{paragraph}</p>
                    ))}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        ) : villageProfile.facts.length === 0 ? (
          <EmptyState
            icon={MapPin}
            title="Konten profil desa belum tersedia"
            description="Informasi desa akan tampil setelah pengurus melengkapi konten."
          />
        ) : null}

        <div className="rounded-xl border border-brand-copper/30 bg-brand-copper/10 p-5 text-sm text-[#8a5f40]">
          <p className="inline-flex items-start gap-2">
            <BookOpen className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            Seluruh informasi pada halaman ini bersumber dari data resmi yang
            dikelola pengurus KKN.
          </p>
        </div>
      </div>
    </>
  );
}

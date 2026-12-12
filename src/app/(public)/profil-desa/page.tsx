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

        <section
          aria-labelledby="village-sources-title"
          className="rounded-xl border border-brand-copper/30 bg-brand-copper/10 p-5"
        >
          <div className="flex items-start gap-3">
            <BookOpen
              className="mt-1 size-5 shrink-0 text-brand-copper"
              aria-hidden="true"
            />
            <div className="space-y-3">
              <h2
                id="village-sources-title"
                className="font-heading text-xl text-text-main"
              >
                Sumber dan catatan data
              </h2>
              <p className="text-sm leading-relaxed text-text-muted">
                Informasi ini dirangkum dari tulisan blog Desa Sukamenak yang
                diterbitkan pada Maret 2013. Data wilayah dan potensi tersebut
                bersifat historis dan belum diverifikasi sebagai kondisi
                terbaru; konfirmasikan kepada pemerintah desa untuk angka
                terkini.
              </p>
              <ul className="space-y-2 text-sm">
                {villageProfile.sources.map((source) => (
                  <li key={source.url}>
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-11 inline-flex items-center gap-1 font-medium text-brand-copper underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-copper focus-visible:ring-offset-2"
                    >
                      {source.title} ({source.publishedAt})
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

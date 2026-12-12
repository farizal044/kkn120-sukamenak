import type { Metadata } from "next";
import { BookOpen, Milestone } from "lucide-react";

import { PageHero } from "@/components/public/page-hero";
import { Reveal } from "@/components/motion/reveal";
import { EmptyState } from "@/components/shared/empty-state";
import { kknProfile, hasProfileContent } from "@/content/profile";

export const metadata: Metadata = {
  title: "Profil KKN",
  description:
    "Profil Kuliah Kerja Nyata (KKN) Sukamenak 120, Universitas Siliwangi.",
};

export default function ProfilKknPage() {
  return (
    <>
      <PageHero
        eyebrow="Profil"
        title="Profil KKN Sukamenak 120"
        description="Informasi mengenai pelaksanaan KKN Sukamenak 120 Universitas Siliwangi."
      />

      <div className="mx-auto w-full max-w-6xl space-y-12 px-4 py-14 sm:px-6 lg:px-8">
        {hasProfileContent(kknProfile) ? (
          <div className="grid gap-10 lg:grid-cols-[0.7fr_0.3fr]">
            <div className="space-y-10">
              {kknProfile.sections.map((section, index) => (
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

            {kknProfile.milestones.length > 0 ? (
              <aside className="space-y-4 rounded-xl border bg-bg-secondary p-5">
                <p className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.22em] text-brand-copper">
                  <Milestone className="size-4" aria-hidden="true" />
                  Tonggak
                </p>
                <ul className="space-y-4">
                  {kknProfile.milestones.map((item) => (
                    <li key={`${item.date}-${item.title}`} className="space-y-1">
                      <p className="text-xs text-text-muted">{item.date}</p>
                      <p className="text-sm font-medium text-text-main">
                        {item.title}
                      </p>
                      <p className="text-sm leading-relaxed text-text-muted">
                        {item.description}
                      </p>
                    </li>
                  ))}
                </ul>
              </aside>
            ) : null}
          </div>
        ) : (
          <EmptyState
            icon={BookOpen}
            title="Konten profil KKN belum tersedia"
            description="Pengurus dapat melengkapi teks profil pada berkas konten situs."
          />
        )}
      </div>
    </>
  );
}

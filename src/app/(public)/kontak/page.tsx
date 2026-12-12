import type { Metadata } from "next";
import { Contact, ExternalLink } from "lucide-react";

import { PageHero } from "@/components/public/page-hero";
import { Reveal } from "@/components/motion/reveal";
import { EmptyState } from "@/components/shared/empty-state";
import { contactChannels } from "@/content/contact";
import { siteConfig } from "@/content/site";

export const metadata: Metadata = {
  title: "Kontak",
  description:
    "Informasi kontak resmi KKN Sukamenak 120 Universitas Siliwangi.",
};

export default function KontakPage() {
  return (
    <>
      <PageHero
        eyebrow="Kontak"
        title="Hubungi Kami"
        description="Kanal komunikasi resmi KKN Sukamenak 120 akan ditampilkan di halaman ini."
      />

      <div className="mx-auto w-full max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        {contactChannels.length === 0 ? (
          <EmptyState
            icon={Contact}
            title="Informasi kontak belum tersedia"
            description="Pengurus dapat melengkapi email, media sosial, atau alamat pada berkas kontak situs."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {contactChannels.map((channel, index) => (
              <Reveal key={`${channel.label}-${channel.href}`} delay={index * 0.05}>
                <a
                  href={channel.href}
                  className="flex h-full items-start gap-3 rounded-xl border bg-card p-5 shadow-sm transition-colors hover:border-brand-copper"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand-gold/25 text-brand-slate">
                    <Contact className="size-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1 space-y-1">
                    <span className="block text-xs font-medium uppercase tracking-[0.18em] text-text-muted">
                      {channel.label}
                    </span>
                    <span className="block break-words text-sm text-text-main">
                      {channel.value}
                    </span>
                  </span>
                  <ExternalLink
                    className="size-4 shrink-0 text-text-muted"
                    aria-hidden="true"
                  />
                </a>
              </Reveal>
            ))}
          </div>
        )}

        <div className="mt-10 rounded-xl border border-brand-copper/30 bg-brand-copper/10 p-5 text-sm text-[#8a5f40]">
          <p>
            {siteConfig.name} · {siteConfig.university}
          </p>
          <p className="mt-1 text-[#8a5f40]/80">{siteConfig.village}</p>
        </div>
      </div>
    </>
  );
}

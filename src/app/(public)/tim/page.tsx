import type { Metadata } from "next";
import { Users } from "lucide-react";

import { MemberCard } from "@/components/public/member-card";
import { PageHero } from "@/components/public/page-hero";
import { Reveal } from "@/components/motion/reveal";
import { EmptyState } from "@/components/shared/empty-state";
import { getPublishedMembers } from "@/server/queries/public";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tim",
  description:
    "Anggota tim KKN Sukamenak 120 Universitas Siliwangi yang ditampilkan untuk publik.",
};

export default async function TimPage() {
  const members = await getPublishedMembers();

  return (
    <>
      <PageHero
        eyebrow="Tim"
        title="Tim KKN Sukamenak 120"
        description="Anggota kelompok yang terlibat dalam pelaksanaan program KKN."
      />

      <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        {members.length === 0 ? (
          <EmptyState
            icon={Users}
            title="Belum ada anggota tim"
            description="Anggota yang ditampilkan untuk publik akan muncul di halaman ini."
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((member, index) => (
              <Reveal key={member.id} delay={index * 0.04}>
                <MemberCard member={member} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

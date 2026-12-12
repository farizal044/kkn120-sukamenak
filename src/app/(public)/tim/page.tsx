import type { Metadata } from "next";

import { PageHero } from "@/components/public/page-hero";
import { MemberDirectory } from "@/components/public/member-directory";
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
        <MemberDirectory members={members} />
      </div>
    </>
  );
}

"use client";

import { useState } from "react";
import { Users } from "lucide-react";

import { MemberCard, type MemberCardData } from "@/components/public/member-card";
import { Reveal } from "@/components/motion/reveal";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import {
  matchesTeamMemberFilter,
  TEAM_MEMBER_FILTERS,
  type TeamMemberFilter,
} from "@/lib/constants";

export function MemberDirectory({
  members,
}: {
  members: MemberCardData[];
}) {
  const [activeFilter, setActiveFilter] = useState<TeamMemberFilter>("ALL");
  const filteredMembers = members.filter((member) =>
    matchesTeamMemberFilter(member.role, activeFilter),
  );
  const activeLabel =
    TEAM_MEMBER_FILTERS.find((filter) => filter.value === activeFilter)?.label ??
    "Semua";

  return (
    <div className="space-y-8">
      <div
        role="group"
        aria-label="Filter anggota berdasarkan peran"
        className="flex flex-wrap gap-2"
      >
        {TEAM_MEMBER_FILTERS.map((filter) => {
          const isActive = activeFilter === filter.value;

          return (
            <Button
              key={filter.value}
              type="button"
              size="sm"
              variant={isActive ? "default" : "outline"}
              aria-pressed={isActive}
              onClick={() => setActiveFilter(filter.value)}
              className="min-h-11"
            >
              {filter.label}
            </Button>
          );
        })}
      </div>

      {filteredMembers.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredMembers.map((member, index) => (
            <Reveal key={member.id} delay={index * 0.04}>
              <MemberCard member={member} />
            </Reveal>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Users}
          title={
            activeFilter === "ALL"
              ? "Belum ada anggota tim"
              : `Belum ada anggota pada kategori ${activeLabel}`
          }
          description="Anggota yang ditampilkan untuk publik akan muncul di halaman ini."
        />
      )}

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        Menampilkan {filteredMembers.length} anggota untuk kategori {activeLabel}.
      </p>
    </div>
  );
}

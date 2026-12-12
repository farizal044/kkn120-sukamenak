"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Users,
} from "lucide-react";
import { useReducedMotion } from "framer-motion";

import { MemberCard, type MemberCardData } from "@/components/public/member-card";
import { Reveal } from "@/components/motion/reveal";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import {
  matchesTeamMemberFilter,
  TEAM_MEMBER_FILTERS,
  type TeamMemberFilter,
} from "@/lib/constants";

const MARQUEE_SPEED = 24;

export function MemberDirectory({
  members,
}: {
  members: MemberCardData[];
}) {
  const [activeFilter, setActiveFilter] = useState<TeamMemberFilter>("ALL");
  const [repeatCount, setRepeatCount] = useState(1);
  const [hasOverflow, setHasOverflow] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);
  const viewportRef = useRef<HTMLDivElement>(null);
  const firstSetRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const filteredMembers = useMemo(
    () =>
      members.filter((member) =>
        matchesTeamMemberFilter(member.role, activeFilter),
      ),
    [activeFilter, members],
  );
  const activeLabel =
    TEAM_MEMBER_FILTERS.find((filter) => filter.value === activeFilter)?.label ??
    "Semua";
  const shouldScroll =
    activeFilter === "ALL" && hasOverflow && filteredMembers.length > 1;

  useEffect(() => {
    const viewport = viewportRef.current;
    const firstSet = firstSetRef.current;
    if (!viewport || !firstSet) return;

    const updateLayout = () => {
      const cycleWidth = firstSet.scrollWidth;
      const viewportWidth = viewport.clientWidth;
      const firstCard = firstSet.querySelector<HTMLElement>(
        "[data-member-card]",
      );
      const gap = Number.parseFloat(getComputedStyle(firstSet).columnGap) || 0;
      const cardStep = (firstCard?.offsetWidth ?? 0) + gap;
      const overflows =
        filteredMembers.length > 1 && cycleWidth > viewportWidth;

      setHasOverflow(overflows);
      setRepeatCount(
        overflows
          ? Math.ceil((2 * cycleWidth + cardStep + viewportWidth) / cycleWidth)
          : 1,
      );
    };

    const resizeObserver = new ResizeObserver(updateLayout);
    resizeObserver.observe(viewport);
    resizeObserver.observe(firstSet);
    updateLayout();

    return () => resizeObserver.disconnect();
  }, [activeFilter, filteredMembers.length]);

  useEffect(() => {
    if (viewportRef.current) viewportRef.current.scrollLeft = 0;
  }, [activeFilter]);

  const shouldAnimate =
    shouldScroll &&
    isPlaying &&
    !isHovered &&
    !isFocused &&
    !isInteracting &&
    reduceMotion === false;

  useEffect(() => {
    if (!shouldAnimate) return;

    const viewport = viewportRef.current;
    const firstSet = firstSetRef.current;
    if (!viewport || !firstSet) return;

    let frameId = 0;
    let previousTime: number | undefined;

    const move = (time: number) => {
      if (previousTime !== undefined) {
        const elapsed = Math.min(time - previousTime, 50);
        const cycleWidth = firstSet.scrollWidth;
        viewport.scrollLeft += (elapsed * MARQUEE_SPEED) / 1000;

        if (cycleWidth > 0 && viewport.scrollLeft >= cycleWidth) {
          viewport.scrollLeft %= cycleWidth;
        }
      }

      previousTime = time;
      frameId = window.requestAnimationFrame(move);
    };

    frameId = window.requestAnimationFrame(move);
    return () => window.cancelAnimationFrame(frameId);
  }, [shouldAnimate, filteredMembers.length]);

  const moveByCard = useCallback(
    (direction: -1 | 1) => {
      const viewport = viewportRef.current;
      const firstSet = firstSetRef.current;
      if (!viewport || !firstSet) return;

      const cycleWidth = firstSet.scrollWidth;
      const firstCard = firstSet.querySelector<HTMLElement>(
        "[data-member-card]",
      );
      if (cycleWidth === 0 || !firstCard) return;

      const gap = Number.parseFloat(getComputedStyle(firstSet).columnGap) || 0;
      const step = firstCard.offsetWidth + gap;
      const offsetInCycle = viewport.scrollLeft % cycleWidth;
      const baseOffset = cycleWidth + offsetInCycle;

      viewport.scrollLeft = baseOffset;
      viewport.scrollTo({
        left: baseOffset + direction * step,
        behavior: reduceMotion ? "auto" : "smooth",
      });
    },
    [reduceMotion],
  );

  return (
    <div className="space-y-8">
      <div
        role="group"
        aria-label="Filter anggota berdasarkan peran"
        className="flex flex-wrap justify-center gap-2"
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

      {activeFilter === "ALL" && filteredMembers.length > 0 ? (
        <section
          aria-label={`Anggota tim: ${activeLabel}`}
          aria-roledescription="carousel"
          className="space-y-4"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onFocusCapture={() => setIsFocused(true)}
          onBlurCapture={(event) => {
            if (
              !event.currentTarget.contains(
                event.relatedTarget as Node | null,
              )
            ) {
              setIsFocused(false);
            }
          }}
          onPointerDown={() => setIsInteracting(true)}
          onPointerUp={() => setIsInteracting(false)}
          onPointerCancel={() => setIsInteracting(false)}
        >
          {shouldScroll ? (
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm text-text-muted">
                Geser untuk melihat anggota lainnya
              </p>
              <div className="flex shrink-0 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-11 w-11"
                  aria-label="Tampilkan anggota sebelumnya"
                  onClick={() => moveByCard(-1)}
                >
                  <ChevronLeft aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-11 w-11"
                  aria-label="Tampilkan anggota berikutnya"
                  onClick={() => moveByCard(1)}
                >
                  <ChevronRight aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-11 w-11"
                  aria-label={
                    isPlaying
                      ? "Jeda gerak otomatis anggota"
                      : "Lanjutkan gerak otomatis anggota"
                  }
                  aria-pressed={isPlaying}
                  disabled={reduceMotion !== false}
                  onClick={() => setIsPlaying((playing) => !playing)}
                >
                  {isPlaying ? (
                    <Pause aria-hidden="true" />
                  ) : (
                    <Play aria-hidden="true" />
                  )}
                </Button>
              </div>
            </div>
          ) : null}

          <div
            ref={viewportRef}
            className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <div
              className={`flex ${
                shouldScroll ? "w-max" : "w-full justify-center"
              }`}
            >
              {Array.from(
                { length: shouldScroll ? repeatCount : 1 },
                (_, copyIndex) => (
                  <div
                    key={`member-set-${copyIndex}`}
                    ref={copyIndex === 0 ? firstSetRef : undefined}
                    role="list"
                    aria-label={
                      copyIndex === 0 ? `Daftar anggota: ${activeLabel}` : undefined
                    }
                    aria-hidden={copyIndex > 0 ? true : undefined}
                    className="flex w-max shrink-0 gap-6 px-3 py-2"
                  >
                    {filteredMembers.map((member) => (
                      <div
                        key={`${copyIndex}-${member.id}`}
                        role="listitem"
                        data-member-card
                        className="w-64 shrink-0"
                      >
                        <MemberCard member={member} />
                      </div>
                    ))}
                  </div>
                ),
              )}
            </div>
          </div>
        </section>
      ) : filteredMembers.length > 0 ? (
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

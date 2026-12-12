import type { ReactNode } from "react";

import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

type PageHeroProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
  className?: string;
};

export function PageHero({
  eyebrow,
  title,
  description,
  children,
  className,
}: PageHeroProps) {
  return (
    <section className={cn("relative overflow-hidden bg-bg-secondary", className)}>
      <div
        className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-brand-gold/30 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-32 left-1/3 size-72 rounded-full bg-brand-copper/20 blur-3xl"
        aria-hidden="true"
      />
      <div className="relative mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <Reveal className="max-w-3xl space-y-4">
          {eyebrow ? (
            <p className="text-xs font-medium uppercase tracking-[0.3em] text-brand-copper">
              {eyebrow}
            </p>
          ) : null}
          <h1 className="font-heading text-3xl leading-tight text-text-main sm:text-4xl lg:text-5xl">
            {title}
          </h1>
          {description ? (
            <p className="max-w-2xl text-sm leading-relaxed text-text-muted sm:text-base">
              {description}
            </p>
          ) : null}
          {children ? <div className="pt-2">{children}</div> : null}
        </Reveal>
      </div>
    </section>
  );
}

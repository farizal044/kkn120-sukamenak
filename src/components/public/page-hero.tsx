import type { ReactNode } from "react";
import Image from "next/image";

import { Reveal } from "@/components/motion/reveal";
import {
  PUBLIC_PAGE_APPEARANCES,
  type PublicPageKey,
} from "@/content/page-appearance";
import { cn } from "@/lib/utils";
import { getPublicPageAppearance } from "@/server/queries/public";

type PageHeroProps = {
  children?: ReactNode;
  className?: string;
} & (
  | { pageKey: PublicPageKey; eyebrow?: never; title?: never; description?: never }
  | {
      pageKey?: never;
      eyebrow?: string;
      title: string;
      description?: string;
    }
);

export async function PageHero(props: PageHeroProps) {
  const { children, className } = props;
  const pageKey = props.pageKey;
  const defaults = pageKey ? PUBLIC_PAGE_APPEARANCES[pageKey] : null;
  const page = pageKey ? await getPublicPageAppearance(pageKey) : null;
  const eyebrow = defaults?.eyebrow ?? ("eyebrow" in props ? props.eyebrow : undefined);
  const title =
    page?.title ?? defaults?.title ?? ("title" in props ? props.title : "");
  const description =
    page?.subtitle ??
    defaults?.subtitle ??
    ("description" in props ? props.description : undefined);

  return (
    <section
      className={cn(
        "relative -mt-20 overflow-hidden bg-bg-secondary sm:-mt-24",
        className,
      )}
    >
      {page?.backgroundUrl ? (
        <Image
          src={page.backgroundUrl}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
      ) : null}
      {page?.backgroundUrl ? (
        <div
          className="absolute inset-0 bg-gradient-to-r from-white/80 via-white/65 to-white/45"
          aria-hidden="true"
        />
      ) : null}
      <div
        className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-brand-gold/30 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-32 left-1/3 size-72 rounded-full bg-brand-copper/20 blur-3xl"
        aria-hidden="true"
      />
      <div className="relative mx-auto w-full max-w-6xl px-4 pb-14 pt-32 sm:px-6 sm:pb-16 sm:pt-36 lg:px-8">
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

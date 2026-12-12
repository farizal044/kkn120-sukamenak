import type { ReactNode } from "react";
import Image from "next/image";

type ContentDetailHeroProps = {
  eyebrow: string;
  title: string;
  coverUrl: string;
  children?: ReactNode;
};

export function ContentDetailHero({
  eyebrow,
  title,
  coverUrl,
  children,
}: ContentDetailHeroProps) {
  return (
    <section className="relative isolate flex min-h-[62svh] overflow-hidden bg-slate-950 sm:min-h-[72svh]">
      <Image
        src={coverUrl}
        alt={`Foto sampul ${eyebrow.toLowerCase()}: ${title}`}
        fill
        priority
        sizes="100vw"
        className="object-cover object-center"
      />
      <div
        className="absolute inset-0 bg-slate-950/25"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/35 to-slate-900/10"
        aria-hidden="true"
      />
      <div className="relative z-10 mx-auto flex w-full max-w-6xl items-end px-4 pb-32 pt-20 sm:px-6 sm:pb-36 lg:px-8">
        <div className="max-w-4xl space-y-4">
          <p className="text-xs font-medium uppercase tracking-[0.3em] text-white/85">
            {eyebrow}
          </p>
          <h1 className="font-heading text-3xl leading-tight text-white sm:text-4xl lg:text-5xl">
            {title}
          </h1>
          {children ? (
            <div className="space-y-3 pt-1 text-white">{children}</div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

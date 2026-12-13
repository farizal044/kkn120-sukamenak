import { ExternalLink } from "lucide-react";

import { getSocialMediaLinkDetails } from "@/lib/social-media";

type SocialMediaEmbedProps = {
  title: string;
  url: string;
};

export function SocialMediaEmbed({ title, url }: SocialMediaEmbedProps) {
  const media = getSocialMediaLinkDetails(url);
  if (!media) return null;

  return (
    <section className="space-y-5">
      <div className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-[0.24em] text-brand-copper">
          Media Sosial
        </p>
        <h2 className="font-heading text-2xl text-text-main">
          Dokumentasi di {media.platform}
        </h2>
      </div>
      {media.embedUrl ? (
        <div
          className={`mx-auto w-full overflow-hidden rounded-xl border bg-black ${
            media.platform === "YouTube"
              ? "aspect-video"
              : media.platform === "TikTok"
                ? "aspect-[9/16] max-h-[740px] max-w-[416px]"
                : "h-[640px] max-w-[540px]"
          }`}
        >
          <iframe
            src={media.embedUrl}
            title={`${media.platform}: ${title}`}
            loading="lazy"
            allow="encrypted-media; picture-in-picture; web-share"
            allowFullScreen
            className="size-full border-0"
          />
        </div>
      ) : (
        <p className="text-sm text-text-muted">
          Sematan tidak tersedia untuk tautan ini. Buka media di platform
          aslinya.
        </p>
      )}
      <a
        href={url}
        target="_blank"
        rel="noreferrer noopener"
        className="inline-flex min-h-11 items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium text-text-main transition-colors hover:border-brand-copper hover:text-brand-slate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ExternalLink className="size-4" aria-hidden="true" />
        Buka di {media.platform}
      </a>
    </section>
  );
}

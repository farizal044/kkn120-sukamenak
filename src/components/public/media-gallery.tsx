"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Film, ImageIcon, Maximize2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { isCloudinaryUrl } from "@/lib/media";
import { cn } from "@/lib/utils";

export type GalleryItem = {
  id: string;
  title: string;
  type: string;
  secureUrl: string;
  alt: string;
  caption: string | null;
};

type MediaGalleryProps = {
  items: GalleryItem[];
  className?: string;
  columns?: 2 | 3;
};

export function MediaGallery({ items, className, columns = 3 }: MediaGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const active = activeIndex === null ? null : items[activeIndex];

  function step(direction: -1 | 1) {
    if (activeIndex === null || items.length === 0) return;
    setActiveIndex((activeIndex + direction + items.length) % items.length);
  }

  return (
    <>
      <div
        className={cn(
          "grid gap-4 sm:grid-cols-2",
          columns === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2",
          className,
        )}
      >
        {items.map((item, index) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveIndex(index)}
            aria-label={`Buka ${item.title}`}
            className="group relative aspect-[4/3] overflow-hidden rounded-xl border bg-bg-secondary text-left shadow-sm transition-transform duration-300 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {item.type === "video" ? (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-text-muted">
                <Film className="size-8" aria-hidden="true" />
                <span className="text-xs font-medium uppercase tracking-wide">
                  Video
                </span>
              </div>
            ) : isCloudinaryUrl(item.secureUrl) ? (
              <Image
                src={item.secureUrl}
                alt={item.alt}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-2 px-4 text-center text-text-muted">
                <ImageIcon className="size-8" aria-hidden="true" />
                <span className="line-clamp-2 text-xs">{item.alt}</span>
              </div>
            )}
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-brand-slate/80 to-transparent p-3">
              <span className="line-clamp-1 text-sm font-medium text-white">
                {item.title}
              </span>
            </span>
            <span className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-full bg-white/85 text-brand-slate opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
              <Maximize2 className="size-4" aria-hidden="true" />
            </span>
          </button>
        ))}
      </div>

      <Dialog
        open={activeIndex !== null}
        onOpenChange={(open) => {
          if (!open) setActiveIndex(null);
        }}
      >
        <DialogContent className="max-w-5xl gap-3 p-4 sm:p-6">
          {active ? (
            <>
              <DialogTitle className="pr-8 font-heading text-xl text-text-main">
                {active.title}
              </DialogTitle>
              <DialogDescription className="sr-only">
                {active.caption ?? active.alt}
              </DialogDescription>

              <div className="relative flex max-h-[70vh] min-h-48 items-center justify-center overflow-hidden rounded-lg bg-black">
                {active.type === "video" ? (
                  <video
                    src={active.secureUrl}
                    controls
                    className="max-h-[70vh] w-full"
                    aria-label={active.alt}
                  >
                    <track kind="captions" />
                  </video>
                ) : isCloudinaryUrl(active.secureUrl) ? (
                  <Image
                    src={active.secureUrl}
                    alt={active.alt}
                    width={1600}
                    height={1000}
                    sizes="90vw"
                    className="h-auto max-h-[70vh] w-auto object-contain"
                  />
                ) : (
                  <p className="p-8 text-center text-sm text-white/80">
                    {active.alt}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between gap-3">
                <p className="min-w-0 text-xs text-text-muted">
                  {active.caption ?? active.alt}
                </p>
                <div className="flex shrink-0 items-center gap-1">
                  <span className="mr-1 text-xs text-text-muted">
                    {(activeIndex ?? 0) + 1} / {items.length}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => step(-1)}
                    aria-label="Media sebelumnya"
                  >
                    <ChevronLeft aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => step(1)}
                    aria-label="Media berikutnya"
                  >
                    <ChevronRight aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}

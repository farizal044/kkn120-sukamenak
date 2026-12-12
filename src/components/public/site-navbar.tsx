"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu } from "lucide-react";

import { MAIN_NAV, PROFILE_NAV, siteConfig } from "@/content/site";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteNavbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 12);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full transition-colors duration-300",
        scrolled
          ? "border-b border-border/70 bg-white/80 backdrop-blur-md"
          : "border-b border-transparent bg-transparent",
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:h-20 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-3"
          aria-label={`${siteConfig.name} — beranda`}
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-slate font-heading text-sm font-semibold text-brand-gold">
            120
          </span>
          <span className="min-w-0">
            <span className="block truncate font-heading text-base leading-tight text-text-main sm:text-lg">
              {siteConfig.name}
            </span>
            <span className="block truncate text-[11px] uppercase tracking-[0.18em] text-text-muted">
              {siteConfig.university}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigasi utama">
          {MAIN_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-md px-3 py-2 text-sm transition-colors hover:bg-brand-copper/10 hover:text-brand-slate",
                isActive(pathname, item.href)
                  ? "font-medium text-brand-slate"
                  : "text-text-muted",
              )}
            >
              {item.title}
            </Link>
          ))}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className={cn(
                  "inline-flex items-center gap-1 rounded-md px-3 py-2 text-sm transition-colors hover:bg-brand-copper/10 hover:text-brand-slate",
                  pathname.startsWith("/profil")
                    ? "font-medium text-brand-slate"
                    : "text-text-muted",
                )}
              >
                Profil
                <ChevronDown className="size-4" aria-hidden="true" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              {PROFILE_NAV.map((item) => (
                <DropdownMenuItem key={item.href} asChild>
                  <Link href={item.href}>{item.title}</Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="lg:hidden"
              aria-label="Buka menu navigasi"
            >
              <Menu aria-hidden="true" />
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-sm">
            <DialogTitle className="pr-8 font-heading">Menu Navigasi</DialogTitle>
            <nav className="grid gap-1" aria-label="Navigasi seluler">
              {[MAIN_NAV[0], ...PROFILE_NAV, ...MAIN_NAV.slice(1)].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex items-center justify-between rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-bg-secondary",
                    isActive(pathname, item.href)
                      ? "bg-brand-copper/10 font-medium text-brand-slate"
                      : "text-text-main",
                  )}
                >
                  {item.title}
                  <ChevronDown
                    className="size-4 -rotate-90 text-text-muted"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </nav>
            <div className="flex items-center justify-between rounded-lg bg-bg-secondary px-3 py-2 text-xs text-text-muted">
              <span>{siteConfig.university}</span>
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-1 font-medium text-brand-slate"
              >
                Panel Admin
              </Link>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </header>
  );
}

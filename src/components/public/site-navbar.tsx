"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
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
      <div className="mx-auto flex h-20 w-full max-w-[1600px] items-center justify-between gap-6 px-4 sm:h-24 sm:px-8 lg:px-12 xl:px-16 2xl:px-20">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-3.5"
          aria-label={`${siteConfig.name} — beranda`}
        >
          <Image
            src="/images/logo-bulat.png"
            alt="Logo KKN Sukamenak 120"
            width={64}
            height={64}
            priority
            className="size-11 shrink-0 object-contain sm:size-14"
          />
          <span className="min-w-0">
            <span className="block truncate font-heading text-lg leading-tight text-[#1c353d] sm:text-xl">
              {siteConfig.name}
            </span>
            <span className="block truncate text-[10px] uppercase tracking-[0.22em] text-[#1c353d]/70 sm:text-[11px]">
              {siteConfig.university}
            </span>
          </span>
        </Link>

        <nav
          className="hidden items-center gap-1 min-[1360px]:flex min-[1440px]:gap-2"
          aria-label="Navigasi utama"
        >
          {MAIN_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-colors hover:text-brand-slate min-[1440px]:px-4 min-[1440px]:text-[15px]",
                isActive(pathname, item.href)
                  ? "text-[#1c353d] after:absolute after:-bottom-2 after:left-3 after:right-3 after:h-[3px] after:rounded-full after:bg-brand-copper after:content-[''] min-[1440px]:after:left-4 min-[1440px]:after:right-4"
                  : "text-[#1c353d]/75",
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
                  "relative inline-flex items-center gap-1 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-colors hover:text-brand-slate min-[1440px]:px-4 min-[1440px]:text-[15px]",
                  pathname.startsWith("/profil")
                    ? "text-[#1c353d] after:absolute after:-bottom-2 after:left-3 after:right-3 after:h-[3px] after:rounded-full after:bg-brand-copper after:content-[''] min-[1440px]:after:left-4 min-[1440px]:after:right-4"
                    : "text-[#1c353d]/75",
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
              className="min-[1360px]:hidden"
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

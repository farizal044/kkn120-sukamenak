"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import type { Role } from "@prisma/client";
import { ExternalLink, LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { ADMIN_NAV, ROLE_LABELS } from "@/lib/constants";

type AdminHeaderProps = {
  user: {
    name: string | null;
    email: string;
    role: Role;
  };
};

function getInitials(name: string | null, email: string) {
  const source = name?.trim() || email;
  return source
    .split(/\s+/)
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function resolvePageTitle(pathname: string) {
  const match = ADMIN_NAV.filter((item) => {
    if (item.href === "/admin" || item.href === "/admin/village-profile") {
      return pathname === item.href;
    }
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  }).sort((a, b) => b.href.length - a.href.length)[0];

  return match?.title ?? "Dashboard";
}

export function AdminHeader({ user }: AdminHeaderProps) {
  const pathname = usePathname();
  const currentPage = resolvePageTitle(pathname);

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-3 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/80 md:px-6">
      <SidebarTrigger />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-text-main">
          {currentPage}
        </p>
        <p className="hidden text-xs text-text-muted sm:block">
          Dashboard Admin KKN Sukamenak 120
        </p>
      </div>

      <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex">
        <Link href="/" target="_blank" rel="noopener noreferrer">
          <ExternalLink aria-hidden="true" />
          Lihat Situs
        </Link>
      </Button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="flex size-9 items-center justify-center rounded-full bg-brand-slate text-xs font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            aria-label="Menu akun"
          >
            {getInitials(user.name, user.email)}
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel className="font-normal">
            <span className="block truncate text-sm font-medium text-text-main">
              {user.name ?? "Tanpa Nama"}
            </span>
            <span className="block truncate text-xs text-text-muted">
              {user.email}
            </span>
            <span className="mt-1 inline-block rounded-full bg-brand-gold/40 px-2 py-0.5 text-[11px] font-medium text-text-main">
              {ROLE_LABELS[user.role]}
            </span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onSelect={(event) => {
              event.preventDefault();
              void signOut({ callbackUrl: "/login" });
            }}
          >
            <LogOut aria-hidden="true" />
            Keluar
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}

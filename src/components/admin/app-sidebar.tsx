"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import type { Role } from "@prisma/client";
import { Loader2, LogOut } from "lucide-react";
import { toast } from "sonner";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { ADMIN_NAV, ROLE_LABELS } from "@/lib/constants";

type AppSidebarProps = {
  user: {
    name: string | null;
    email: string;
    role: Role;
  };
};

export function AppSidebar({ user }: AppSidebarProps) {
  const pathname = usePathname();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const items = ADMIN_NAV.filter(
    (item) => !item.superAdminOnly || user.role === "SUPER_ADMIN",
  );
  const mainItems = items.filter((item) => item.group !== "village");
  const villageItems = items.filter((item) => item.group === "village");

  function isItemActive(href: string) {
    if (href === "/admin" || href === "/admin/village-profile") {
      return pathname === href;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function renderMenu(navItems: typeof items) {
    return (
      <SidebarMenu>
        {navItems.map((item) => (
          <SidebarMenuItem key={item.href}>
            <SidebarMenuButton
              asChild
              isActive={isItemActive(item.href)}
              tooltip={item.title}
            >
              <Link href={item.href}>
                <item.icon aria-hidden="true" />
                <span>{item.title}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    );
  }

  async function handleLogout() {
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    try {
      await signOut({ callbackUrl: "/login" });
    } catch {
      setIsLoggingOut(false);
      toast.error("Gagal keluar. Silakan coba lagi.");
    }
  }

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-16 shrink-0 justify-center border-b border-sidebar-border/60 p-0">
        <Link
          href="/admin"
          className="flex h-full w-full items-center gap-3 px-4 text-sidebar-foreground group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
        >
          <Image
            src="/images/logo-bulat.png"
            alt="Logo KKN Sukamenak 120"
            width={64}
            height={64}
            priority
            className="size-9 shrink-0 object-contain"
          />
          <span className="flex flex-col leading-tight group-data-[collapsible=icon]:hidden">
            <span className="text-sm font-semibold">Sukamenak 120</span>
            <span className="text-xs text-sidebar-foreground/60">
              Panel Admin
            </span>
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Manajemen Konten</SidebarGroupLabel>
          <SidebarGroupContent>{renderMenu(mainItems)}</SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Profil Desa</SidebarGroupLabel>
          <SidebarGroupContent>{renderMenu(villageItems)}</SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border/60">
        <div className="px-2 py-1 text-xs text-sidebar-foreground/70 group-data-[collapsible=icon]:hidden">
          <p className="truncate font-medium text-sidebar-foreground">
            {user.name ?? "Tanpa Nama"}
          </p>
          <p className="truncate">{ROLE_LABELS[user.role]}</p>
        </div>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              type="button"
              onClick={() => void handleLogout()}
              disabled={isLoggingOut}
              tooltip={isLoggingOut ? "Sedang keluar" : "Keluar"}
              aria-label={isLoggingOut ? "Sedang keluar" : "Keluar"}
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              {isLoggingOut ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : (
                <LogOut aria-hidden="true" />
              )}
              <span>{isLoggingOut ? "Keluar..." : "Keluar"}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

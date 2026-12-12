import type { ReactNode } from "react";

import { SiteFooter } from "@/components/public/site-footer";
import { SiteNavbar } from "@/components/public/site-navbar";

/**
 * Layout publik: Navbar (transparan → blur saat scroll) + Footer.
 */
export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteNavbar />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}

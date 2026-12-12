import Image from "next/image";
import Link from "next/link";

import { PUBLIC_NAV, siteConfig } from "@/content/site";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t bg-bg-secondary">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.2fr_1fr_1fr] lg:px-8">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <Image
              src="/images/logo-bulat.png"
              alt="Logo KKN Sukamenak 120"
              width={56}
              height={56}
              className="size-11 shrink-0 object-contain"
            />
            <div>
              <p className="font-heading text-lg text-text-main">{siteConfig.name}</p>
              <p className="text-xs uppercase tracking-[0.18em] text-text-muted">
                {siteConfig.university}
              </p>
            </div>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-text-muted">
            {siteConfig.description}
          </p>
        </div>

        <nav aria-label="Navigasi footer" className="space-y-3">
          <p className="text-xs font-medium uppercase tracking-[0.24em] text-text-muted">
            Jelajahi
          </p>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
            {PUBLIC_NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-text-main transition-colors hover:text-brand-copper"
                >
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-3">
          <p className="text-xs font-medium uppercase tracking-[0.24em] text-text-muted">
            Informasi
          </p>
          <p className="text-sm leading-relaxed text-text-muted">
            Website profil dan portofolio resmi {siteConfig.name},{" "}
            {siteConfig.university}.
          </p>
          <Link
            href="/login"
            className="inline-flex text-sm font-medium text-brand-slate underline-offset-4 hover:underline"
          >
            Panel Admin
          </Link>
        </div>
      </div>

      <div className="border-t">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            © {year} {siteConfig.name}. Seluruh hak cipta dilindungi.
          </p>
          <p>{siteConfig.village} · {siteConfig.university}</p>
        </div>
      </div>
    </footer>
  );
}

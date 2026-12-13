import Image from "next/image";
import Link from "next/link";

import { PUBLIC_NAV, siteConfig } from "@/content/site";

export function SiteFooter() {
  const year = new Date().getFullYear();
  const footerNav = PUBLIC_NAV.filter(
    (item) => item.href !== "/profil-kkn" && item.href !== "/kontak",
  );

  return (
    <footer className="border-t border-white/15 bg-brand-slate text-white">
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
              <p className="font-heading text-lg text-white">{siteConfig.name}</p>
              <p className="text-xs uppercase tracking-[0.18em] text-white/70">
                {siteConfig.university}
              </p>
            </div>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-white/75">
            {siteConfig.description}
          </p>
        </div>

        <nav aria-label="Navigasi footer" className="space-y-3">
          <p className="text-xs font-medium uppercase tracking-[0.24em] text-white/70">
            Jelajahi
          </p>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
            {footerNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-white transition-colors hover:text-brand-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Media sosial" className="space-y-3">
          <p className="text-xs font-medium uppercase tracking-[0.24em] text-white/70">
            Ikuti Kami
          </p>
          <div className="flex gap-3">
            <a
              href="https://www.instagram.com/kkn120.sukamenak/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram KKN Sukamenak 120"
              className="inline-flex size-11 items-center justify-center rounded-full border border-white/25 text-white transition-colors hover:border-brand-gold hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand-slate"
            >
              <svg
                viewBox="0 0 24 24"
                className="size-5 fill-none stroke-current stroke-2"
                aria-hidden="true"
              >
                <rect width="18" height="18" x="3" y="3" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle className="fill-current stroke-none" cx="18" cy="6" r="1" />
              </svg>
            </a>
            <a
              href="https://www.tiktok.com/@kkn120_sukamenak"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok KKN Sukamenak 120"
              className="inline-flex size-11 items-center justify-center rounded-full border border-white/25 text-white transition-colors hover:border-brand-gold hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand-slate"
            >
              <svg
                viewBox="0 0 24 24"
                className="size-5 fill-current"
                aria-hidden="true"
              >
                <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.13 1.77 4.2 1.14 1.14 2.74 1.69 4.28 1.82v4.1c-1.44-.05-2.9-.35-4.2-.97-.56-.27-1.08-.62-1.6-.97-.01 2.97.01 5.94-.02 8.9-.08 1.42-.55 2.82-1.37 3.99-1.32 1.96-3.68 3.24-6.04 3.28-1.45.08-2.9-.31-4.14-1.05-2.06-1.22-3.51-3.47-3.72-5.86-.03-.5-.04-1.01-.02-1.51.18-1.9 1.12-3.72 2.58-4.96 1.66-1.45 3.98-2.14 6.18-1.74.02 1.51-.04 3.02-.04 4.53-1.01-.33-2.2-.24-3.08.37-.64.42-1.12 1.08-1.37 1.8-.2.5-.14 1.06-.13 1.59.24 1.67 1.84 3.07 3.54 2.92 1.13-.01 2.21-.67 2.8-1.63.19-.33.4-.67.41-1.06.1-1.87.06-3.74.07-5.61.01-4.21-.01-8.42.02-12.63z" />
              </svg>
            </a>
          </div>
          <Link
            href="/login"
            className="inline-flex text-sm font-medium text-white underline-offset-4 transition-colors hover:text-brand-gold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            Panel Admin
          </Link>
        </nav>
      </div>

      <div className="border-t border-white/15">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-white/70 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            © {year} {siteConfig.name}. Seluruh hak cipta dilindungi.
          </p>
          <p>{siteConfig.village} · {siteConfig.university}</p>
        </div>
      </div>
    </footer>
  );
}

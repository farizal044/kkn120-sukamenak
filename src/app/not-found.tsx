import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-bg-secondary px-6 text-center">
      <p className="text-sm font-medium uppercase tracking-[0.3em] text-brand-copper">
        404
      </p>
      <h1 className="font-heading text-3xl text-text-main sm:text-4xl">
        Halaman tidak ditemukan
      </h1>
      <p className="max-w-md text-sm text-text-muted">
        Alamat yang Anda tuju tidak tersedia atau sudah dipindahkan.
      </p>
      <Button asChild>
        <Link href="/">Kembali ke Beranda</Link>
      </Button>
    </main>
  );
}

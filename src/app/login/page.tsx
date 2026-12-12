import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { Skeleton } from "@/components/ui/skeleton";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Masuk Admin",
  robots: { index: false, follow: false },
};

export default async function LoginPage() {
  const session = await auth();
  if (session?.user) {
    redirect("/admin");
  }

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="relative hidden flex-col justify-between overflow-hidden bg-brand-slate p-10 text-white lg:flex">
        <div
          className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(200,157,126,0.35),transparent_55%)]"
          aria-hidden="true"
        />
        <div className="relative">
          <p className="text-xs font-medium uppercase tracking-[0.35em] text-brand-gold">
            Universitas Siliwangi
          </p>
          <h1 className="mt-4 max-w-md font-heading text-4xl leading-tight">
            Dashboard Admin KKN Sukamenak 120
          </h1>
          <p className="mt-4 max-w-sm text-sm text-white/70">
            Kelola program kerja, kegiatan, media, dan tim dari satu tempat.
            Perubahan langsung tampil di halaman publik.
          </p>
        </div>
        <p className="relative text-xs text-white/50">
          KKN Sukamenak 120 &middot; Universitas Siliwangi
        </p>
      </section>

      <section className="flex items-center justify-center bg-bg-secondary px-6 py-12">
        <div className="w-full max-w-sm rounded-xl border bg-card p-6 shadow-sm sm:p-8">
          <div className="mb-6 space-y-1">
            <p className="text-xs font-medium uppercase tracking-[0.25em] text-brand-copper">
              Panel Admin
            </p>
            <h2 className="font-heading text-2xl text-text-main">Masuk</h2>
            <p className="text-sm text-text-muted">
              Gunakan akun admin yang telah terdaftar.
            </p>
          </div>

          <Suspense fallback={<Skeleton className="h-56 w-full" />}>
            <LoginForm />
          </Suspense>
        </div>
      </section>
    </main>
  );
}

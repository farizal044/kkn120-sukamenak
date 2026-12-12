import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <main
      role="status"
      aria-label="Memuat halaman masuk"
      className="grid min-h-screen lg:grid-cols-2"
    >
      <div className="hidden bg-brand-slate lg:block" />
      <section className="flex items-center justify-center bg-bg-secondary px-6 py-12">
        <div className="w-full max-w-sm space-y-6 rounded-xl border bg-card p-6 shadow-sm sm:p-8">
          <div className="space-y-3">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-4 w-full" />
          </div>
          <Skeleton className="h-56 w-full" />
        </div>
      </section>
    </main>
  );
}

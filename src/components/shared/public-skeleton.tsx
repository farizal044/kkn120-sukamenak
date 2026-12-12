import { Skeleton } from "@/components/ui/skeleton";

type PublicSkeletonProps = {
  cards?: number;
  detail?: boolean;
};

/**
 * Kerangka loading bersama untuk route publik. Dipakai oleh setiap loading.tsx
 * agar tidak ada layout shift saat data Server Component sedang diambil.
 */
export function PublicSkeleton({ cards = 6, detail = false }: PublicSkeletonProps) {
  if (detail) {
    return (
      <div
        role="status"
        aria-label="Memuat halaman"
        className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <Skeleton className="h-5 w-32" />
        <Skeleton className="mt-4 h-10 w-3/4 max-w-2xl" />
        <Skeleton className="mt-3 h-5 w-1/2 max-w-md" />
        <div className="mt-8 flex flex-wrap gap-2">
          <Skeleton className="h-7 w-24 rounded-full" />
          <Skeleton className="h-7 w-28 rounded-full" />
        </div>
        <div className="mt-10 grid gap-8 lg:grid-cols-[1.4fr_0.6fr]">
          <div className="space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
          <Skeleton className="h-48 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-label="Memuat halaman"
      className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8"
    >
      <Skeleton className="h-5 w-32" />
      <Skeleton className="mt-4 h-10 w-2/3 max-w-xl" />
      <Skeleton className="mt-3 h-5 w-1/2 max-w-md" />
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: cards }, (_, index) => (
          <div key={index} className="space-y-3 rounded-xl border p-5">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-6 w-4/5" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        ))}
      </div>
    </div>
  );
}

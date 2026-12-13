import type { ReactNode } from "react";

export function VillageFormSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-4 rounded-xl border p-4 sm:p-5">
      <div>
        <h2 className="font-medium text-text-main">{title}</h2>
        <p className="text-sm text-text-muted">{description}</p>
      </div>
      {children}
    </section>
  );
}

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

type FormShellProps = {
  title: string;
  description: string;
  backHref: string;
  children: ReactNode;
};

export function FormShell({
  title,
  description,
  backHref,
  children,
}: FormShellProps) {
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link
        href={backHref}
        className="inline-flex items-center gap-1 text-sm text-text-muted transition-colors hover:text-text-main"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Kembali
      </Link>

      <div>
        <h1 className="font-heading text-2xl text-text-main sm:text-3xl">
          {title}
        </h1>
        <p className="mt-1 text-sm text-text-muted">{description}</p>
      </div>

      <Card>
        <CardContent className="pt-6">{children}</CardContent>
      </Card>
    </div>
  );
}

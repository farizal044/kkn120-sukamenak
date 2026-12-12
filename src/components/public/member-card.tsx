import Image from "next/image";

import { Card, CardContent } from "@/components/ui/card";
import { isCloudinaryUrl } from "@/lib/media";

export type MemberCardData = {
  id: string;
  name: string;
  role: string;
  photoUrl: string | null;
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export function MemberCard({ member }: { member: MemberCardData }) {
  return (
    <Card className="h-full overflow-hidden shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[4/3] w-full bg-bg-secondary">
        {isCloudinaryUrl(member.photoUrl) ? (
          <Image
            src={member.photoUrl}
            alt={`Foto ${member.name} — ${member.role}`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <span className="flex size-20 items-center justify-center rounded-full bg-brand-slate font-heading text-2xl text-brand-gold">
              {initials(member.name)}
            </span>
          </div>
        )}
      </div>
      <CardContent className="space-y-1 p-5">
        <p className="font-heading text-lg leading-snug text-text-main">
          {member.name}
        </p>
        <p className="text-sm text-text-muted">{member.role}</p>
      </CardContent>
    </Card>
  );
}

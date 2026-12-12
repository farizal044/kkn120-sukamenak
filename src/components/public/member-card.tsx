import Image from "next/image";

import { Card } from "@/components/ui/card";

export type MemberCardData = {
  id: string;
  role: string;
  photoUrl: string;
};

export function MemberCard({ member }: { member: MemberCardData }) {
  return (
    <Card className="overflow-hidden border-0 bg-transparent shadow-md transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:shadow-xl motion-reduce:transition-none">
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-bg-secondary">
        <Image
          src={member.photoUrl}
          alt={`Foto anggota tim KKN Sukamenak 120, kategori ${member.role}`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-contain"
        />
      </div>
    </Card>
  );
}

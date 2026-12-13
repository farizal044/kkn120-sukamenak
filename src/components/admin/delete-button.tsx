"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { ActionResult } from "@/lib/types";

type DeleteButtonProps = {
  id: string;
  label: string;
  action: (id: string) => Promise<ActionResult>;
  description?: string;
  withLabel?: boolean;
};

export function DeleteButton({
  id,
  label,
  action,
  description,
  withLabel = false,
}: DeleteButtonProps) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const deleteLock = useRef(false);
  const router = useRouter();

  async function handleDelete() {
    if (deleteLock.current) return;
    deleteLock.current = true;
    setPending(true);
    try {
      const result = await action(id);
      if (result.ok) {
        if (result.warning) {
          toast.warning(result.warning);
        } else {
          toast.success(result.message);
        }
        setOpen(false);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    } catch {
      toast.error("Gagal menghapus data. Silakan coba lagi.");
    } finally {
      deleteLock.current = false;
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant={withLabel ? "destructive" : "ghost"}
          size={withLabel ? "default" : "icon"}
          aria-label={`Hapus ${label}`}
        >
          <Trash2
            className={withLabel ? undefined : "text-destructive"}
            aria-hidden="true"
          />
          {withLabel ? "Hapus Profil Desa" : null}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Hapus {label}?</DialogTitle>
          <DialogDescription>
            {description ??
              "Tindakan ini tidak dapat dibatalkan. Data akan dihapus dari database."}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={pending}
          >
            Batal
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={pending}
            aria-busy={pending}
          >
            {pending ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : (
              <Trash2 aria-hidden="true" />
            )}
            {pending ? "Menghapus..." : "Hapus"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

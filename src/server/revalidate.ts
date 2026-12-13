import { revalidatePath } from "next/cache";

type ContentEntity = "program" | "activity" | "media" | "member" | "user";

type RevalidateOptions = {
  slug?: string;
  previousSlug?: string;
  programSlugs?: string[];
};

/**
 * Titik terpusat invalidasi cache (FR-21). Semua Server Action konten wajib
 * memanggil fungsi ini setelah mutasi berhasil.
 */
export function revalidateContent(
  entity: ContentEntity,
  options: RevalidateOptions = {},
) {
  revalidatePath("/");

  switch (entity) {
    case "program":
      revalidatePath("/program-kerja");
      revalidatePath("/timeline");
      if (options.slug) revalidatePath(`/program-kerja/${options.slug}`);
      if (options.previousSlug) {
        revalidatePath(`/program-kerja/${options.previousSlug}`);
      }
      revalidatePath("/admin/programs");
      revalidatePath("/admin/timeline");
      break;
    case "activity":
      revalidatePath("/kegiatan");
      if (options.slug) revalidatePath(`/kegiatan/${options.slug}`);
      if (options.previousSlug) {
        revalidatePath(`/kegiatan/${options.previousSlug}`);
      }
      for (const slug of options.programSlugs ?? []) {
        revalidatePath(`/program-kerja/${slug}`);
      }
      revalidatePath("/admin/activities");
      break;
    case "media":
      revalidatePath("/dokumentasi");
      for (const slug of options.programSlugs ?? []) {
        revalidatePath(`/program-kerja/${slug}`);
      }
      revalidatePath("/admin/media");
      break;
    case "member":
      revalidatePath("/tim");
      revalidatePath("/admin/members");
      break;
    case "user":
      revalidatePath("/admin/users");
      break;
  }
}

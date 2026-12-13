import { revalidatePath } from "next/cache";
import { PUBLIC_PAGE_APPEARANCES } from "@/content/page-appearance";

type ContentEntity =
  | "program"
  | "activity"
  | "outcome"
  | "media"
  | "member"
  | "user"
  | "page"
  | "village";

type RevalidateOptions = {
  slug?: string;
  previousSlug?: string;
  programSlugs?: string[];
  activitySlugs?: string[];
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
      revalidatePath("/hasil-dampak");
      if (options.slug) revalidatePath(`/program-kerja/${options.slug}`);
      if (options.previousSlug) {
        revalidatePath(`/program-kerja/${options.previousSlug}`);
      }
      revalidatePath("/admin/programs");
      revalidatePath("/admin/timeline");
      break;
    case "activity":
      revalidatePath("/kegiatan");
      revalidatePath("/hasil-dampak");
      if (options.slug) revalidatePath(`/kegiatan/${options.slug}`);
      if (options.previousSlug) {
        revalidatePath(`/kegiatan/${options.previousSlug}`);
      }
      for (const slug of options.programSlugs ?? []) {
        revalidatePath(`/program-kerja/${slug}`);
      }
      revalidatePath("/admin/activities");
      break;
    case "outcome":
      revalidatePath("/hasil-dampak");
      for (const slug of options.programSlugs ?? []) {
        revalidatePath(`/program-kerja/${slug}`);
      }
      for (const slug of options.activitySlugs ?? []) {
        revalidatePath(`/kegiatan/${slug}`);
      }
      revalidatePath("/admin/outcomes");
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
    case "page":
      for (const page of Object.values(PUBLIC_PAGE_APPEARANCES)) {
        revalidatePath(page.href);
      }
      revalidatePath("/admin/pages");
      break;
    case "village":
      revalidatePath("/profil-desa");
      revalidatePath("/admin/village-profile");
      revalidatePath("/admin/village-profile/statistics");
      revalidatePath("/admin/village-profile/sections");
      revalidatePath("/admin/village-profile/potentials");
      revalidatePath("/admin/village-profile/farmer-groups");
      revalidatePath("/admin/village-profile/map-points");
      revalidatePath("/admin/village-profile/sources");
      break;
  }
}

/**
 * next/image hanya diizinkan untuk host yang terdaftar di next.config.mjs.
 * URL di luar Cloudinary ditampilkan sebagai fallback (inisial/link), bukan
 * `<img>` bebas yang melewati optimasi dan validasi host.
 */
export function isCloudinaryUrl(url: string | null | undefined): url is string {
  return Boolean(url && /^https:\/\/res\.cloudinary\.com\//.test(url));
}

export const MEMBER_PHOTO_PUBLIC_ID_PREFIX = "kkn120-team-";

const MEMBER_PHOTO_PUBLIC_ID_PATTERN =
  /^(?:kkn-sukamenak-120\/team\/)?kkn120-team-[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i;

export function isMemberPhotoCloudinaryId(value: string): boolean {
  return MEMBER_PHOTO_PUBLIC_ID_PATTERN.test(value);
}

export const CONTENT_COVER_PUBLIC_ID_PREFIX = {
  program: "kkn120-program-cover-",
  activity: "kkn120-activity-cover-",
} as const;

const CONTENT_COVER_PUBLIC_ID_PATTERN =
  /^(?:kkn-sukamenak-120\/covers\/(?:programs|activities)\/)?kkn120-(?:program|activity)-cover-[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i;

export function isContentCoverCloudinaryId(value: string): boolean {
  return CONTENT_COVER_PUBLIC_ID_PATTERN.test(value);
}

export const PAGE_BACKGROUND_PUBLIC_ID_PREFIX = "kkn120-page-background-";

const PAGE_BACKGROUND_PUBLIC_ID_PATTERN =
  /^(?:kkn-sukamenak-120\/page-backgrounds\/)?kkn120-page-background-[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i;

export function isPageBackgroundCloudinaryId(value: string): boolean {
  return PAGE_BACKGROUND_PUBLIC_ID_PATTERN.test(value);
}

export type VillageAssetType =
  | "cover"
  | "potential"
  | "farmer-group"
  | "map-point";

export const VILLAGE_ASSET_PUBLIC_ID_PREFIX: Record<VillageAssetType, string> = {
  cover: "village-cover-",
  potential: "village-potential-",
  "farmer-group": "village-farmer-group-",
  "map-point": "village-map-point-",
};

const VILLAGE_ASSET_PUBLIC_ID_PATTERN =
  /^(?:.*\/)?village-(?:cover|potential|farmer-group|map-point)-[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i;

export function isVillageAssetCloudinaryId(value: string): boolean {
  return VILLAGE_ASSET_PUBLIC_ID_PATTERN.test(value);
}

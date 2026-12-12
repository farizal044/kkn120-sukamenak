/**
 * next/image hanya diizinkan untuk host yang terdaftar di next.config.mjs.
 * URL di luar Cloudinary ditampilkan sebagai fallback (inisial/link), bukan
 * `<img>` bebas yang melewati optimasi dan validasi host.
 */
export function isCloudinaryUrl(url: string | null | undefined): url is string {
  return Boolean(url && /^https:\/\/res\.cloudinary\.com\//.test(url));
}

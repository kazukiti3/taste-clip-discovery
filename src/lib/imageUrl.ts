/**
 * Image URL helpers.
 * - Rewrites Supabase Storage public URLs to use the on-the-fly
 *   image transformation endpoint so that listing/card UIs only
 *   download a small thumbnail instead of the original 2-5 MB photo.
 * - Falls back gracefully for non-Supabase URLs (e.g. bundled assets,
 *   external CDNs) by returning the original URL.
 *
 * Supabase public URL pattern:
 *   https://{ref}.supabase.co/storage/v1/object/public/{bucket}/{path}
 * Render endpoint:
 *   https://{ref}.supabase.co/storage/v1/render/image/public/{bucket}/{path}?width=...&quality=...&resize=cover
 */

const SUPABASE_OBJECT = "/storage/v1/object/public/";
const SUPABASE_RENDER = "/storage/v1/render/image/public/";

export interface ThumbOptions {
  width?: number;
  height?: number;
  quality?: number; // 1-100
  resize?: "cover" | "contain" | "fill";
}

export const getThumbUrl = (
  url: string | null | undefined,
  opts: ThumbOptions = {}
): string => {
  if (!url) return "";
  // Skip data: URIs, blob:, and local bundled assets
  if (/^(data:|blob:)/.test(url)) return url;
  if (!url.includes(SUPABASE_OBJECT)) return url;

  const { width = 600, height, quality = 70, resize = "cover" } = opts;
  const rewritten = url.replace(SUPABASE_OBJECT, SUPABASE_RENDER);
  const params = new URLSearchParams();
  params.set("width", String(width));
  if (height) params.set("height", String(height));
  params.set("quality", String(quality));
  params.set("resize", resize);
  return `${rewritten}?${params.toString()}`;
};

/** Tiny blurred placeholder (~20px wide, low quality) for instant paint. */
export const getPlaceholderUrl = (url: string | null | undefined): string => {
  if (!url) return "";
  if (!url.includes(SUPABASE_OBJECT)) return "";
  return getThumbUrl(url, { width: 24, quality: 20 });
};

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

export interface ThumbOptions {
  width?: number;
  height?: number;
  quality?: number; // 1-100
  resize?: "cover" | "contain" | "fill";
}

/**
 * NOTE: Supabase Storage image transformation (`/render/image/public/`) is
 * a paid add-on and is NOT enabled on this project — calling it returns
 * 403 `FeatureNotEnabled` and breaks every image. Until it's enabled we
 * just return the original public URL untouched.
 */
export const getThumbUrl = (
  url: string | null | undefined,
  _opts: ThumbOptions = {}
): string => {
  if (!url) return "";
  return url;
};

/** Placeholder URL — disabled while image transformation is unavailable. */
export const getPlaceholderUrl = (_url: string | null | undefined): string => "";

import { useState, useMemo, ImgHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { getThumbUrl, getPlaceholderUrl, ThumbOptions } from "@/lib/imageUrl";

interface SmartImageProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "loading"> {
  src: string | null | undefined;
  /** Target render width in CSS px. Used for the thumbnail variant. */
  width?: number;
  height?: number;
  /** Image quality 1-100 (default 70). */
  quality?: number;
  resize?: ThumbOptions["resize"];
  /** Load the full-resolution variant after the thumbnail paints. */
  loadFull?: boolean;
  /** Set true for above-the-fold LCP images. */
  priority?: boolean;
  /** Show a blurred low-res placeholder while loading. */
  placeholder?: boolean;
  /** Override the loading attribute (default 'lazy', or 'eager' when priority). */
  loading?: "lazy" | "eager";
  /** Fallback label (e.g. shop name) shown when src is empty or fails to load. */
  fallbackName?: string;
}

/**
 * Fast-loading image:
 *  - Renders a tiny blurred placeholder for instant paint
 *  - Loads a thumbnail-sized variant by default
 *  - Optionally upgrades to the full-res image once loaded
 *  - lazy-loads by default; mark `priority` for hero/LCP images
 */
const SmartImage = ({
  src,
  width = 600,
  height,
  quality = 70,
  resize = "cover",
  loadFull = false,
  priority = false,
  placeholder = true,
  loading,
  className,
  alt = "",
  fallbackName,
  ...rest
}: SmartImageProps) => {
  const thumb = useMemo(
    () => getThumbUrl(src, { width, height, quality, resize }),
    [src, width, height, quality, resize]
  );
  const blur = useMemo(
    () => (placeholder ? getPlaceholderUrl(src) : ""),
    [src, placeholder]
  );

  const [thumbLoaded, setThumbLoaded] = useState(false);
  const [fullLoaded, setFullLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  const finalSrc = loadFull && thumbLoaded ? src || "" : thumb;

  if (!src || errored) {
    const label = (fallbackName || alt || "").trim();
    const initials = label
      ? label
          .split(/\s+/)
          .slice(0, 2)
          .map((w) => w[0])
          .join("")
          .toUpperCase()
      : "?";
    return (
      <div
        className={cn(
          "relative overflow-hidden flex items-center justify-center bg-muted text-muted-foreground",
          className
        )}
        aria-label={label || alt}
      >
        <div className="flex flex-col items-center justify-center px-2 text-center">
          <span className="text-2xl font-bold tracking-wide opacity-70">{initials}</span>
          {label && (
            <span className="mt-1 text-[10px] font-medium leading-tight line-clamp-2 opacity-80">
              {label}
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={cn("relative overflow-hidden bg-muted", className)}>
      {blur && !fullLoaded && (
        <img
          src={blur}
          alt=""
          aria-hidden
          className="absolute inset-0 w-full h-full object-cover scale-110 blur-md"
        />
      )}
      <img
        {...rest}
        src={finalSrc}
        alt={alt}
        loading={loading ?? (priority ? "eager" : "lazy")}
        decoding="async"
        // @ts-expect-error - fetchpriority is a valid HTML attr
        fetchpriority={priority ? "high" : "auto"}
        onLoad={(e) => {
          if (loadFull && !thumbLoaded) {
            setThumbLoaded(true);
          } else {
            setFullLoaded(true);
          }
          rest.onLoad?.(e);
        }}
        onError={(e) => {
          setErrored(true);
          rest.onError?.(e);
        }}
        className={cn(
          "relative w-full h-full object-cover transition-opacity duration-300",
          fullLoaded || thumbLoaded ? "opacity-100" : "opacity-0"
        )}
      />
    </div>
  );
};

export default SmartImage;
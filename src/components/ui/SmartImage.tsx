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

  const finalSrc = loadFull && thumbLoaded ? src || "" : thumb;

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
        className={cn(
          "relative w-full h-full object-cover transition-opacity duration-300",
          fullLoaded || thumbLoaded ? "opacity-100" : "opacity-0"
        )}
      />
    </div>
  );
};

export default SmartImage;
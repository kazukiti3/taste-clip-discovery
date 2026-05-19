import SmartImage from "@/components/ui/SmartImage";
import { useState, useRef, useEffect, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { X, MapPin, Star } from "lucide-react";
import type { ShopRow } from "@/hooks/useShops";
import ShopBadges from "@/components/ShopBadges";
import { supabase } from "@/integrations/supabase/client";
import goroichiStory from "@/assets/goroichi-story.png";

interface LocationStoriesModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  locationId: string;
  locationLabel: string;
  onRestaurantClick?: (restaurantName: string) => void;
  shops?: ShopRow[];
  selectedArea?: string;
}

interface StorySlide {
  image: string;
  restaurantName: string;
  description: string;
  rating: number;
  price: string;
  shopData: ShopRow;
}

const LocationStoriesModal = ({ open, onOpenChange, locationId, locationLabel, onRestaurantClick, shops, selectedArea }: LocationStoriesModalProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Fetch shop_photos to use in stories
  const { data: allShopPhotos } = useQuery({
    queryKey: ["all_shop_photos_for_stories"],
    queryFn: async () => {
      const { data } = await supabase
        .from("shop_photos")
        .select("shop_id, image_url")
        .order("created_at", { ascending: false });
      return data || [];
    },
  });

  // Swipe-to-dismiss state
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ y: number; time: number } | null>(null);

  // Build slides from DB shops filtered by genre/feature + area
  const slides: StorySlide[] = (() => {
    if (!shops || shops.length === 0) return [];

    let filtered: ShopRow[];
    if (locationId === "new_shops") {
      // Show shops added within last 7 days
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      filtered = shops.filter(s => {
        if (!s.created_at) return false;
        return new Date(s.created_at) >= oneWeekAgo;
      });
    } else if (locationId === "koshitsu") {
      filtered = shops.filter(s => s.has_private_room === true);
    } else {
      // Match genre (case-insensitive)
      filtered = shops.filter(s =>
        s.genre && s.genre.toLowerCase().replace(/\s+/g, "") === locationId.toLowerCase().replace(/\s+/g, "")
      );
    }

    // Apply area filter if selected
    if (selectedArea) {
      const areaFiltered = filtered.filter(s => {
        const areaLower = (s.area || "").toLowerCase();
        if (selectedArea === "lethanhtôn") return areaLower.includes("lê thánh tôn") || areaLower.includes("le thanh ton");
        if (selectedArea === "benthanh") return areaLower.includes("bến thành") || areaLower.includes("ben thanh");
        if (selectedArea === "phamvietchanh") return areaLower.includes("phạm viết chánh") || areaLower.includes("pham viet chanh");
        return true;
      });
      if (areaFiltered.length > 0) filtered = areaFiltered;
    }

    // Custom story image overrides
    const storyImageOverrides: Record<string, string> = {
      "Goroichi": goroichiStory,
    };

    return filtered.map(s => {
      // Use shop_photos first, then overrides, then default image
      const shopPhoto = allShopPhotos?.find(p => p.shop_id === s.id);
      const image = storyImageOverrides[s.name] || shopPhoto?.image_url || s.image_url || "";
      return {
        image,
        restaurantName: s.name,
        description: s.description || "",
        rating: Number(s.rating) || 4.0,
        price: s.price_display || "",
        shopData: s,
      };
    });
  })();

  useEffect(() => {
    if (!open) {
      setCurrentIndex(0);
      setProgress(0);
      return;
    }

    if (slides.length === 0) return;

    timerRef.current = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          setCurrentIndex(ci => {
            if (ci >= slides.length - 1) {
              onOpenChange(false);
              return 0;
            }
            return ci + 1;
          });
          return 0;
        }
        return prev + 2;
      });
    }, 100);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [open, slides.length, onOpenChange]);

  useEffect(() => {
    setProgress(0);
  }, [currentIndex]);

  const goNext = () => {
    if (currentIndex < slides.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      onOpenChange(false);
    }
  };

  const goPrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  // Swipe-to-dismiss handlers
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    dragStartRef.current = { y: e.touches[0].clientY, time: Date.now() };
    setIsDragging(true);
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!dragStartRef.current) return;
    const deltaY = e.touches[0].clientY - dragStartRef.current.y;
    setDragY(deltaY);
  }, []);

  const handleTouchEnd = useCallback(() => {
    if (!dragStartRef.current) return;
    const velocity = Math.abs(dragY) / (Date.now() - dragStartRef.current.time) * 1000;
    // Dismiss if dragged far enough or fast enough
    if (Math.abs(dragY) > 120 || velocity > 600) {
      onOpenChange(false);
    }
    setDragY(0);
    setIsDragging(false);
    dragStartRef.current = null;
  }, [dragY, onOpenChange]);

  if (slides.length === 0) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          className="p-0 gap-0 border-none overflow-hidden [&>button]:hidden"
          style={{
            background: "hsl(0, 0%, 0%)",
            width: "min(100vw, 420px)",
            maxWidth: "420px",
            height: "min(100vh, 400px)",
            borderRadius: "16px",
          }}
        >
          <div className="flex flex-col items-center justify-center h-full gap-4 p-8">
            <p className="text-white/60 text-sm text-center">「{locationLabel}」に該当するお店がまだありません</p>
            <button onClick={() => onOpenChange(false)} className="px-4 py-2 rounded-full text-xs font-bold" style={{ background: "hsla(0, 0%, 100%, 0.15)", color: "white" }}>
              閉じる
            </button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  const current = slides[currentIndex];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="p-0 gap-0 border-none overflow-hidden [&>button]:hidden"
        style={{
          background: "hsl(0, 0%, 0%)",
          width: "min(100vw, 420px)",
          maxWidth: "420px",
          height: "min(100vh, 750px)",
          maxHeight: "90vh",
          aspectRatio: "9/16",
          borderRadius: "16px",
          transform: `translate(-50%, -50%) translateY(${dragY}px)`,
          opacity: Math.max(0.2, 1 - Math.abs(dragY) / 400),
          transition: isDragging ? "none" : "transform 0.3s ease, opacity 0.3s ease",
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div className="relative w-full h-full flex flex-col">
          {/* Progress bars */}
          <div className="absolute top-0 left-0 right-0 z-20 flex gap-1 px-3 pt-3">
            {slides.map((_, i) => (
              <div key={i} className="flex-1 h-[2px] rounded-full overflow-hidden" style={{ background: "hsla(0, 0%, 100%, 0.3)" }}>
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    background: "hsl(0, 0%, 100%)",
                    width: i < currentIndex ? "100%" : i === currentIndex ? `${progress}%` : "0%",
                    transitionDuration: i === currentIndex ? "100ms" : "0ms",
                  }}
                />
              </div>
            ))}
          </div>

          {/* Header */}
          <div className="absolute top-6 left-0 right-0 z-20 flex items-center justify-between px-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: "hsl(45, 100%, 50%)" }}>
                <MapPin className="w-4 h-4" style={{ color: "hsl(0, 0%, 7%)" }} />
              </div>
              <span className="text-sm font-bold text-white">{locationLabel}</span>
            </div>
            <button onClick={() => onOpenChange(false)} className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: "hsla(0, 0%, 100%, 0.2)" }}>
              <X className="w-4 h-4 text-white" />
            </button>
          </div>

          {/* Image */}
          <div className="flex-1 relative">
            {current.image ? (
              <SmartImage src={current.image} alt={current.restaurantName} width={1080} priority loadFull className="w-full h-full" />
            ) : (
              <div className="w-full h-full flex items-center justify-center" style={{ background: "hsl(0, 0%, 15%)" }}>
                <span className="text-4xl">🍽️</span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

            {/* Shop badges - rendered inside relative container, component uses absolute positioning */}
            <ShopBadges shop={current.shopData} size="lg" className="absolute top-16 right-4 z-20 flex gap-3" />

            {/* Tap zones */}
            <button onClick={goPrev} className="absolute left-0 top-0 w-1/3 h-full z-10" aria-label="Previous" />
            <button onClick={goNext} className="absolute right-0 top-0 w-2/3 h-full z-10" aria-label="Next" />
          </div>

          {/* Restaurant info overlay */}
          <div className="absolute bottom-0 left-0 right-0 z-30 px-5 pb-8">
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (onRestaurantClick) {
                  onOpenChange(false);
                  onRestaurantClick(current.restaurantName);
                }
              }}
              className="text-xl font-black text-white underline underline-offset-2 decoration-white/40 hover:decoration-white transition-all text-left"
            >
              {current.restaurantName}
            </button>
            <p className="text-sm mt-1" style={{ color: "hsla(0, 0%, 100%, 0.8)" }}>{current.description}</p>
            <div className="flex items-center gap-3 mt-3">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 fill-current" style={{ color: "hsl(45, 100%, 50%)" }} />
                <span className="text-sm font-bold" style={{ color: "hsl(45, 100%, 50%)" }}>{current.rating}</span>
              </div>
              <span className="text-sm font-bold" style={{ color: "hsla(0, 0%, 100%, 0.7)" }}>{current.price}</span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LocationStoriesModal;

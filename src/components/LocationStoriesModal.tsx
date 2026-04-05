import { useState, useRef, useEffect } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { X, ChevronLeft, ChevronRight, MapPin, Star } from "lucide-react";

import foodThumb1 from "@/assets/food-thumb-1.jpg";
import foodThumb2 from "@/assets/food-thumb-2.jpg";
import foodThumb3 from "@/assets/food-thumb-3.jpg";
import foodThumb4 from "@/assets/food-thumb-4.jpg";
import foodThumb5 from "@/assets/food-thumb-5.jpg";
import foodThumb6 from "@/assets/food-thumb-6.jpg";

interface LocationStoriesModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  locationId: string;
  locationLabel: string;
  onRestaurantClick?: (restaurantName: string) => void;
}

interface StorySlide {
  image: string;
  restaurantName: string;
  description: string;
  rating: number;
  price: string;
}

const storiesByLocation: Record<string, StorySlide[]> = {
  "yakitori": [
    { image: foodThumb1, restaurantName: "Goroichi", description: "本格炭火焼き鳥と日本酒が楽しめる人気店", rating: 4.8, price: "¥2,000〜" },
    { image: foodThumb2, restaurantName: "Toriki", description: "備長炭で焼く絶品焼き鳥", rating: 4.6, price: "¥1,800〜" },
    { image: foodThumb3, restaurantName: "Yakitori Ken", description: "地鶏を使ったこだわりの一本", rating: 4.5, price: "¥2,500〜" },
  ],
  "pho": [
    { image: foodThumb4, restaurantName: "Pho 24", description: "ベトナム伝統のフォーを楽しめる", rating: 4.3, price: "¥800〜" },
    { image: foodThumb5, restaurantName: "Pho Hung", description: "濃厚牛骨スープのフォー専門店", rating: 4.7, price: "¥900〜" },
    { image: foodThumb6, restaurantName: "Pho Street", description: "本場ハノイの味を再現", rating: 4.4, price: "¥700〜" },
  ],
  "comtam": [
    { image: foodThumb3, restaurantName: "Com Tam Suon", description: "サイゴン名物コムタム", rating: 4.2, price: "¥500〜" },
    { image: foodThumb1, restaurantName: "Com Tam Ba Ghien", description: "炭火焼き豚のコムタム", rating: 4.5, price: "¥600〜" },
  ],
  "bar": [
    { image: foodThumb5, restaurantName: "The Deck", description: "川沿いのルーフトップバー", rating: 4.6, price: "¥1,500〜" },
    { image: foodThumb2, restaurantName: "Saigon Lounge", description: "クラフトカクテル専門バー", rating: 4.4, price: "¥1,200〜" },
    { image: foodThumb6, restaurantName: "Rex Rooftop", description: "夜景が楽しめるバー", rating: 4.3, price: "¥2,000〜" },
  ],
  "american": [
    { image: foodThumb4, restaurantName: "Burger Bros", description: "アメリカンクラフトバーガー", rating: 4.5, price: "¥1,200〜" },
    { image: foodThumb1, restaurantName: "BBQ House", description: "本格スモークBBQ", rating: 4.3, price: "¥2,000〜" },
  ],
  "sushi": [
    { image: foodThumb2, restaurantName: "Sushi Masa", description: "新鮮なネタを使った寿司が自慢", rating: 4.6, price: "¥3,000〜" },
    { image: foodThumb6, restaurantName: "Omakase Zen", description: "おまかせコースの隠れ家寿司", rating: 4.8, price: "¥5,000〜" },
  ],
  "ramen": [
    { image: foodThumb3, restaurantName: "Ramen Ichiban", description: "濃厚豚骨ラーメンの名店", rating: 4.5, price: "¥1,200〜" },
    { image: foodThumb4, restaurantName: "Tsukemen Lab", description: "つけ麺専門のこだわり店", rating: 4.4, price: "¥1,000〜" },
  ],
  "cafe": [
    { image: foodThumb5, restaurantName: "Cafe Apartment", description: "おしゃれな隠れ家カフェ", rating: 4.3, price: "¥600〜" },
    { image: foodThumb1, restaurantName: "Drip & Brew", description: "スペシャルティコーヒー専門", rating: 4.6, price: "¥500〜" },
  ],
  "koshitsu": [
    { image: foodThumb2, restaurantName: "個室ダイニング 雅", description: "完全個室でプライベートな食事を", rating: 4.7, price: "¥3,000〜" },
    { image: foodThumb5, restaurantName: "隠れ家 和", description: "落ち着いた個室空間で和食を堪能", rating: 4.5, price: "¥4,000〜" },
    { image: foodThumb3, restaurantName: "Private Room Bar", description: "個室完備のダイニングバー", rating: 4.4, price: "¥2,500〜" },
  ],
  // Fallback for legacy location IDs
  "lethanhtôn": [
    { image: foodThumb1, restaurantName: "Goroichi", description: "本格炭火焼き鳥と日本酒が楽しめる人気店", rating: 4.8, price: "¥2,000〜" },
    { image: foodThumb2, restaurantName: "Sushi Masa", description: "新鮮なネタを使った寿司が自慢", rating: 4.6, price: "¥3,000〜" },
  ],
};

const LocationStoriesModal = ({ open, onOpenChange, locationId, locationLabel, onRestaurantClick }: LocationStoriesModalProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const slides = storiesByLocation[locationId] || storiesByLocation["lethanhtôn"];

  useEffect(() => {
    if (!open) {
      setCurrentIndex(0);
      setProgress(0);
      return;
    }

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
        }}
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
            <img
              src={current.image}
              alt={current.restaurantName}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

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

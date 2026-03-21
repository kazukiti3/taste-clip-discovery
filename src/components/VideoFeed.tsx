import { useState, useRef, useCallback, useEffect } from "react";
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Star, MapPin, Volume2, VolumeX } from "lucide-react";
import type { Restaurant } from "@/components/RankingStack";

interface VideoFeedProps {
  restaurants: Restaurant[];
  onRestaurantClick: (restaurant: Restaurant) => void;
  rankingLabel?: string;
  onNextRanking?: () => void;
  onPrevRanking?: () => void;
}

// Placeholder videos mapped by index
const placeholderVideos = [
  "https://videos.pexels.com/video-files/3195394/3195394-sd_640_360_25fps.mp4",
  "https://videos.pexels.com/video-files/3298572/3298572-sd_640_360_25fps.mp4",
  "https://videos.pexels.com/video-files/3252637/3252637-sd_640_360_25fps.mp4",
];

const VideoFeed = ({ restaurants, onRestaurantClick, rankingLabel, onNextRanking, onPrevRanking }: VideoFeedProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const touchStartY = useRef(0);
  const touchStartX = useRef(0);

  const currentRestaurant = restaurants[currentIndex];

  const goTo = useCallback((idx: number) => {
    if (idx < 0 || idx >= restaurants.length || isTransitioning) return;
    setIsTransitioning(true);
    setCurrentIndex(idx);
    setTimeout(() => setIsTransitioning(false), 400);
  }, [restaurants.length, isTransitioning]);

  const goNext = useCallback(() => goTo(currentIndex + 1 < restaurants.length ? currentIndex + 1 : 0), [currentIndex, restaurants.length, goTo]);
  const goPrev = useCallback(() => goTo(currentIndex - 1 >= 0 ? currentIndex - 1 : restaurants.length - 1), [currentIndex, restaurants.length, goTo]);

  // Touch/swipe handling
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const deltaY = touchStartY.current - e.changedTouches[0].clientY;
    const deltaX = touchStartX.current - e.changedTouches[0].clientX;
    const absDeltaY = Math.abs(deltaY);
    const absDeltaX = Math.abs(deltaX);

    if (absDeltaY > absDeltaX && absDeltaY > 50) {
      // Vertical swipe
      if (deltaY > 0) goNext();
      else goPrev();
    } else if (absDeltaX > absDeltaY && absDeltaX > 50) {
      // Horizontal swipe → switch ranking
      if (deltaX > 0) onNextRanking?.();
      else onPrevRanking?.();
    }
  };

  // Wheel for desktop
  const handleWheel = useCallback((e: React.WheelEvent) => {
    if (Math.abs(e.deltaY) > 30) {
      if (e.deltaY > 0) goNext();
      else goPrev();
    }
  }, [goNext, goPrev]);

  // Reset video on index change
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.load();
      videoRef.current.play().catch(() => {});
    }
  }, [currentIndex]);

  if (!currentRestaurant) return null;

  const videoSrc = placeholderVideos[currentIndex % placeholderVideos.length];

  return (
    <div
      className="relative w-full h-full overflow-hidden select-none"
      style={{ background: "hsl(0 0% 4%)" }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onWheel={handleWheel}
    >
      {/* Video */}
      <div
        className="absolute inset-0 flex items-center justify-center"
        style={{
          opacity: isTransitioning ? 0 : 1,
          transition: "opacity 0.35s ease-in-out",
        }}
      >
        <video
          ref={videoRef}
          src={videoSrc}
          autoPlay
          loop
          muted={muted}
          playsInline
          className="w-full h-full object-cover"
          onClick={() => onRestaurantClick(currentRestaurant)}
        />
      </div>

      {/* Top gradient */}
      <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-black/60 to-transparent pointer-events-none" />

      {/* Bottom gradient */}
      <div className="absolute bottom-0 left-0 right-0 h-64 bg-gradient-to-t from-black/80 via-black/40 to-transparent pointer-events-none" />

      {/* Title overlay on video */}
      <div className="absolute top-1/3 left-0 right-0 flex items-center justify-center pointer-events-none">
        <h2 className="text-2xl md:text-3xl font-black text-white drop-shadow-lg text-center px-8 leading-tight">
          {currentRestaurant.name}
        </h2>
      </div>

      {/* Mute toggle */}
      <button
        onClick={() => setMuted(!muted)}
        className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-black/40 flex items-center justify-center hover:bg-black/60 transition-colors"
      >
        {muted ? <VolumeX className="w-5 h-5 text-white" /> : <Volume2 className="w-5 h-5 text-white" />}
      </button>

      {/* Right side: nav arrows */}
      <div className="absolute right-3 top-1/2 -translate-y-1/2 flex flex-col items-center gap-2 z-20">
        <button onClick={goPrev} className="w-10 h-10 rounded-full bg-black/30 flex items-center justify-center hover:bg-black/50 transition-colors">
          <ChevronUp className="w-5 h-5 text-white" />
        </button>
        <div className="text-[10px] text-white/60 font-bold writing-vertical py-2">
          次の店をチェック
        </div>
        <button onClick={goNext} className="w-10 h-10 rounded-full bg-black/30 flex items-center justify-center hover:bg-black/50 transition-colors">
          <ChevronDown className="w-5 h-5 text-white" />
        </button>
      </div>

      {/* Bottom: ranking overlay */}
      <div className="absolute bottom-0 left-0 right-0 z-20 p-4 pb-5">
        {/* Available label */}
        <div className="mb-3 flex items-center gap-2">
          <span className="text-sm font-bold text-white/90">今すぐ空席あり🔥（タップで予約）</span>
        </div>

        {/* Ranking items */}
        <div className="space-y-2">
          {restaurants.slice(0, 3).map((r, i) => {
            const isActive = i === currentIndex;
            return (
              <button
                key={r.id}
                onClick={() => {
                  if (isActive) {
                    onRestaurantClick(r);
                  } else {
                    goTo(i);
                  }
                }}
                className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 transition-all text-left"
                style={{
                  background: isActive
                    ? "linear-gradient(135deg, hsla(145, 63%, 42%, 0.85), hsla(145, 63%, 35%, 0.85))"
                    : "hsla(0, 0%, 0%, 0.45)",
                  border: isActive ? "2px solid hsla(145, 63%, 50%, 0.8)" : "1px solid hsla(0, 0%, 100%, 0.1)",
                  transform: isActive ? "scale(1.02)" : "scale(1)",
                }}
              >
                <span className="text-xs font-black text-white/80">{"①②③④⑤⑥⑦⑧⑨⑩"[i]}</span>
                <span className="text-sm font-black text-white truncate flex-1">{r.name}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/15 text-white/70 font-bold shrink-0 flex items-center gap-1">
                  <MapPin className="w-2.5 h-2.5" />
                  {r.area}
                </span>
                <ChevronRight className="w-4 h-4 text-white/50 shrink-0" />
              </button>
            );
          })}
        </div>

        {/* Horizontal ranking switch */}
        <div className="flex items-center justify-center gap-2 mt-3">
          <button onClick={onPrevRanking} className="p-1 rounded-full hover:bg-white/10 transition-colors">
            <ChevronLeft className="w-4 h-4 text-white/50" />
          </button>
          <span className="text-xs text-white/50 font-bold">←次のランキングをチェック→</span>
          <button onClick={onNextRanking} className="p-1 rounded-full hover:bg-white/10 transition-colors">
            <ChevronRight className="w-4 h-4 text-white/50" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default VideoFeed;

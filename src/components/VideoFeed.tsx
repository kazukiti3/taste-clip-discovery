import { useState, useRef, useCallback, useEffect } from "react";
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Volume2, VolumeX, MapPin } from "lucide-react";
import type { Restaurant } from "@/components/RankingStack";

interface VideoFeedProps {
  restaurants: Restaurant[];
  onRestaurantClick: (restaurant: Restaurant) => void;
  rankingLabel?: string;
  onNextRanking?: () => void;
  onPrevRanking?: () => void;
  allRankings?: { label: string; restaurants: Restaurant[] }[];
  activeRankingIdx?: number;
  onRankingSelect?: (idx: number) => void;
}

// Fallback video
const FALLBACK_VIDEO = "https://videos.pexels.com/video-files/3195394/3195394-sd_640_360_25fps.mp4";

const VideoFeed = ({
  restaurants,
  onRestaurantClick,
  rankingLabel,
  onNextRanking,
  onPrevRanking,
  allRankings,
  activeRankingIdx = 0,
  onRankingSelect,
}: VideoFeedProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const touchStartY = useRef(0);
  const touchStartX = useRef(0);
  const carouselRef = useRef<HTMLDivElement>(null);

  const currentRestaurant = restaurants[currentIndex];

  const goTo = useCallback((idx: number) => {
    if (idx < 0 || idx >= restaurants.length || isTransitioning) return;
    setIsTransitioning(true);
    setCurrentIndex(idx);
    setTimeout(() => setIsTransitioning(false), 400);
  }, [restaurants.length, isTransitioning]);

  const goNext = useCallback(() => goTo(currentIndex + 1 < restaurants.length ? currentIndex + 1 : 0), [currentIndex, restaurants.length, goTo]);
  const goPrev = useCallback(() => goTo(currentIndex - 1 >= 0 ? currentIndex - 1 : restaurants.length - 1), [currentIndex, restaurants.length, goTo]);

  // Touch/swipe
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
      if (deltaY > 0) goNext();
      else goPrev();
    } else if (absDeltaX > absDeltaY && absDeltaX > 50) {
      if (deltaX > 0) onNextRanking?.();
      else onPrevRanking?.();
    }
  };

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

  // Reset index when restaurants change
  useEffect(() => {
    setCurrentIndex(0);
  }, [restaurants]);

  // Scroll carousel to active ranking
  useEffect(() => {
    if (carouselRef.current && allRankings) {
      const activeCard = carouselRef.current.children[activeRankingIdx] as HTMLElement;
      if (activeCard) {
        activeCard.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      }
    }
  }, [activeRankingIdx, allRankings]);

  if (!currentRestaurant) return null;

  const videoSrc = currentRestaurant.videoUrl || FALLBACK_VIDEO;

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
      <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-black/70 via-black/30 to-transparent pointer-events-none" />

      {/* Bottom gradient */}
      <div className="absolute bottom-0 left-0 right-0 h-64 bg-gradient-to-t from-black/80 via-black/40 to-transparent pointer-events-none" />

      {/* === Ranking Card Carousel (top) === */}
      {allRankings && allRankings.length > 1 && (
        <div className="absolute top-3 left-0 right-0 z-30 px-2">
          <div
            ref={carouselRef}
            className="flex gap-2 overflow-x-auto scrollbar-hide snap-x snap-mandatory py-1"
            style={{ scrollbarWidth: "none" }}
          >
            {allRankings.map((rk, i) => {
              const isActive = i === activeRankingIdx;
              return (
                <button
                  key={i}
                  onClick={() => onRankingSelect?.(i)}
                  className="snap-center shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap"
                  style={{
                    background: isActive
                      ? "hsla(45, 100%, 50%, 0.95)"
                      : "hsla(0, 0%, 0%, 0.5)",
                    color: isActive ? "hsl(0 0% 7%)" : "hsla(0, 0%, 100%, 0.7)",
                    border: isActive
                      ? "2px solid hsla(45, 100%, 60%, 1)"
                      : "1px solid hsla(0, 0%, 100%, 0.15)",
                    transform: isActive ? "scale(1.05)" : "scale(1)",
                    backdropFilter: "blur(8px)",
                  }}
                >
                  {rk.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Ranking label */}
      {rankingLabel && (
        <div className="absolute top-14 left-0 right-0 z-20 flex justify-center pointer-events-none">
          <span className="text-[11px] font-bold px-3 py-1 rounded-full"
            style={{
              background: "hsla(0, 0%, 0%, 0.4)",
              color: "hsla(45, 100%, 70%, 1)",
              backdropFilter: "blur(4px)",
              border: "1px solid hsla(45, 100%, 50%, 0.3)",
            }}
          >
            {rankingLabel}
          </span>
        </div>
      )}

      {/* Title overlay */}
      <div className="absolute top-1/3 left-0 right-0 flex items-center justify-center pointer-events-none">
        <h2 className="text-2xl md:text-3xl font-black text-white drop-shadow-lg text-center px-8 leading-tight">
          {currentRestaurant.name}
        </h2>
      </div>

      {/* Mute toggle */}
      <button
        onClick={() => setMuted(!muted)}
        className="absolute top-14 right-3 z-30 w-10 h-10 rounded-full flex items-center justify-center hover:bg-black/60 transition-colors"
        style={{ background: "hsla(0, 0%, 0%, 0.4)" }}
      >
        {muted ? <VolumeX className="w-5 h-5 text-white" /> : <Volume2 className="w-5 h-5 text-white" />}
      </button>

      {/* Right nav arrows */}
      <div className="absolute right-3 top-1/2 -translate-y-1/2 flex flex-col items-center gap-2 z-20">
        <button onClick={goPrev} className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-black/50 transition-colors" style={{ background: "hsla(0,0%,0%,0.3)" }}>
          <ChevronUp className="w-5 h-5 text-white" />
        </button>
        <div className="text-[10px] text-white/60 font-bold writing-vertical py-2">
          次の店をチェック
        </div>
        <button onClick={goNext} className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-black/50 transition-colors" style={{ background: "hsla(0,0%,0%,0.3)" }}>
          <ChevronDown className="w-5 h-5 text-white" />
        </button>
      </div>

      {/* Bottom ranking overlay */}
      <div className="absolute bottom-0 left-0 right-0 z-20 p-4 pb-5">
        <div className="mb-3 flex items-center gap-2">
          <span className="text-sm font-bold text-white/90">今すぐ空席あり🔥（タップで予約）</span>
        </div>

        <div className="space-y-2">
          {restaurants.slice(0, 3).map((r, i) => {
            const isActive = i === currentIndex;
            return (
              <button
                key={r.id}
                onClick={() => {
                  if (isActive) onRestaurantClick(r);
                  else goTo(i);
                }}
                className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 transition-all text-left"
                style={{
                  background: isActive
                    ? "linear-gradient(135deg, hsla(145, 63%, 42%, 0.85), hsla(145, 63%, 35%, 0.85))"
                    : "hsla(0, 0%, 0%, 0.45)",
                  border: isActive ? "2px solid hsla(145, 63%, 50%, 0.8)" : "1px solid hsla(0, 0%, 100%, 0.1)",
                  transform: isActive ? "scale(1.02)" : "scale(1)",
                  backdropFilter: "blur(6px)",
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

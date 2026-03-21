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

const FALLBACK_VIDEO = "https://videos.pexels.com/video-files/3195394/3195394-sd_640_360_25fps.mp4";

const VideoFeed = ({
  restaurants,
  onRestaurantClick,
  onNextRanking,
  onPrevRanking,
  allRankings,
  activeRankingIdx = 0,
  onRankingSelect,
}: VideoFeedProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [muted, setMuted] = useState(false);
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

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const deltaY = touchStartY.current - e.changedTouches[0].clientY;
    const deltaX = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(deltaY) > Math.abs(deltaX) && Math.abs(deltaY) > 50) {
      deltaY > 0 ? goNext() : goPrev();
    } else if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 50) {
      deltaX > 0 ? onNextRanking?.() : onPrevRanking?.();
    }
  };

  const handleWheel = useCallback((e: React.WheelEvent) => {
    if (Math.abs(e.deltaY) > 30) {
      e.deltaY > 0 ? goNext() : goPrev();
    }
  }, [goNext, goPrev]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.load();
      videoRef.current.play().catch(() => {});
    }
  }, [currentIndex]);

  useEffect(() => { setCurrentIndex(0); }, [restaurants]);

  if (!currentRestaurant) return null;
  const videoSrc = currentRestaurant.videoUrl || FALLBACK_VIDEO;
  const totalCards = allRankings?.length || 0;

  return (
    <div
      className="relative w-full h-full overflow-hidden select-none"
      style={{ background: "hsl(0 0% 4%)" }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onWheel={handleWheel}
    >
      {/* Video */}
      <div className="absolute inset-0" style={{ opacity: isTransitioning ? 0 : 1, transition: "opacity 0.35s ease-in-out" }}>
        <video ref={videoRef} src={videoSrc} autoPlay loop muted={muted} playsInline className="w-full h-full object-cover" onClick={() => onRestaurantClick(currentRestaurant)} />
      </div>

      {/* Top gradient */}
      <div className="absolute top-0 left-0 right-0 h-28 bg-gradient-to-b from-black/70 via-black/30 to-transparent pointer-events-none" />
      {/* Bottom gradient */}
      <div className="absolute bottom-0 left-0 right-0 pointer-events-none" style={{ height: "55%", background: "linear-gradient(to top, hsla(0,0%,0%,0.85) 0%, hsla(0,0%,0%,0.5) 40%, transparent 100%)" }} />

      {/* ============= STACKED RANKING CARDS ============= */}
      {allRankings && totalCards > 0 && (
        <div className="absolute bottom-0 left-0 right-0 z-20 pb-4 px-3">
          {/* Card stack area */}
          <div className="relative w-full mb-3" style={{ height: 230 }}>
            {allRankings.map((rk, i) => {
              const offset = i - activeRankingIdx;
              const absOffset = Math.abs(offset);
              if (absOffset > 2) return null;

              const isActive = offset === 0;
              const scale = isActive ? 1 : 1 - absOffset * 0.1;
              const translateX = offset * 72;
              const rotation = isActive ? 0 : offset * 3;
              const zIndex = 10 - absOffset;

              return (
                <div
                  key={i}
                  onClick={() => !isActive ? onRankingSelect?.(i) : undefined}
                  className="absolute inset-0 transition-all ease-out"
                  style={{
                    transform: `translateX(${translateX}%) scale(${scale}) rotate(${rotation}deg)`,
                    opacity: isActive ? 1 : 0.7 - absOffset * 0.15,
                    zIndex,
                    filter: isActive ? "none" : `brightness(0.75)`,
                    cursor: isActive ? "default" : "pointer",
                    transitionDuration: "280ms",
                    transformOrigin: isActive ? "center" : offset < 0 ? "right bottom" : "left bottom",
                  }}
                >
                  <div
                    className="mx-auto overflow-hidden"
                    style={{
                      width: "88%",
                      maxWidth: 340,
                      borderRadius: 16,
                      background: isActive
                        ? "linear-gradient(160deg, hsla(0,0%,100%,0.14), hsla(0,0%,100%,0.05))"
                        : "hsla(0,0%,100%,0.06)",
                      backdropFilter: "blur(16px)",
                      border: isActive ? "1.5px solid hsla(45,100%,60%,0.45)" : "1px solid hsla(0,0%,100%,0.1)",
                      boxShadow: isActive
                        ? "0 8px 32px hsla(0,0%,0%,0.5), 0 0 0 1px hsla(45,100%,60%,0.1)"
                        : "0 4px 16px hsla(0,0%,0%,0.3)",
                    }}
                  >
                    {/* Card header */}
                    <div className="px-3 pt-3 pb-1.5 flex items-center justify-between">
                      <span className="text-xs font-black text-white">{rk.label}</span>
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded-full"
                        style={{ background: "hsla(45,100%,50%,0.2)", color: "hsl(45 100% 70%)" }}>
                        TOP 3
                      </span>
                    </div>

                    {/* Divider */}
                    <div className="mx-3 h-px" style={{ background: "linear-gradient(90deg, transparent, hsla(45,100%,60%,0.3), transparent)" }} />

                    {/* Restaurant list */}
                    <div className="px-2.5 py-2 space-y-1.5">
                      {rk.restaurants.slice(0, 3).map((r, ri) => {
                        const isCurrent = isActive && ri === currentIndex;
                        return (
                          <button
                            key={r.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (isActive) {
                                if (ri === currentIndex) onRestaurantClick(r);
                                else goTo(ri);
                              }
                            }}
                            className="w-full flex items-center gap-2 px-2 py-2 rounded-xl text-left transition-all"
                            style={{
                              background: isCurrent
                                ? "linear-gradient(135deg, hsla(145,63%,42%,0.8), hsla(145,63%,35%,0.8))"
                                : "hsla(0,0%,100%,0.05)",
                              border: isCurrent ? "1.5px solid hsla(145,63%,50%,0.6)" : "1px solid hsla(0,0%,100%,0.06)",
                              transform: isCurrent ? "scale(1.02)" : "scale(1)",
                            }}
                          >
                            {/* Rank badge */}
                            <span className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-black text-white shrink-0"
                              style={{
                                background: ri === 0
                                  ? "linear-gradient(135deg, hsl(43 96% 56%), hsl(30 100% 50%))"
                                  : ri === 1
                                  ? "linear-gradient(135deg, hsl(0 0% 75%), hsl(0 0% 63%))"
                                  : "linear-gradient(135deg, hsl(25 57% 50%), hsl(15 50% 35%))",
                              }}
                            >
                              {ri + 1}
                            </span>
                            {/* Thumb */}
                            <div className="w-8 h-8 rounded-lg overflow-hidden shrink-0" style={{ boxShadow: "0 1px 4px hsla(0,0%,0%,0.3)" }}>
                              <img src={r.image} alt={r.name} className="w-full h-full object-cover" />
                            </div>
                            {/* Info */}
                            <div className="flex-1 min-w-0">
                              <p className="text-[11px] font-bold text-white truncate">{r.name}</p>
                              <p className="text-[9px] text-white/40 flex items-center gap-0.5">
                                <MapPin className="w-2 h-2" />{r.area}
                              </p>
                            </div>
                            {isCurrent && (
                              <span className="text-[8px] font-bold text-white/70 px-1.5 py-0.5 rounded-full" style={{ background: "hsla(0,0%,100%,0.15)" }}>
                                再生中
                              </span>
                            )}
                            <ChevronRight className="w-3.5 h-3.5 text-white/30 shrink-0" />
                          </button>
                        );
                      })}
                    </div>

                    {/* Side card label (only on non-active cards) */}
                    {!isActive && (
                      <div className="px-3 pb-2 flex justify-center">
                        <span className="text-[9px] font-bold text-white/50">
                          {offset < 0 ? `← ${rk.label}` : `${rk.label} →`}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Nav arrows */}
            {totalCards > 1 && (
              <>
                <button onClick={onPrevRanking} className="absolute -left-1 top-1/2 -translate-y-1/2 z-30 w-8 h-8 rounded-full flex items-center justify-center"
                  style={{ background: "hsla(0,0%,0%,0.5)", backdropFilter: "blur(4px)" }}>
                  <ChevronLeft className="w-4 h-4 text-white/80" />
                </button>
                <button onClick={onNextRanking} className="absolute -right-1 top-1/2 -translate-y-1/2 z-30 w-8 h-8 rounded-full flex items-center justify-center"
                  style={{ background: "hsla(0,0%,0%,0.5)", backdropFilter: "blur(4px)" }}>
                  <ChevronRight className="w-4 h-4 text-white/80" />
                </button>
              </>
            )}
          </div>

          {/* Pagination dots */}
          {totalCards > 1 && (
            <div className="flex items-center justify-center gap-1.5 mb-1">
              {allRankings.map((_, i) => (
                <button key={i} onClick={() => onRankingSelect?.(i)}
                  className="rounded-full transition-all"
                  style={{
                    width: i === activeRankingIdx ? 16 : 6,
                    height: 6,
                    background: i === activeRankingIdx ? "hsl(45 100% 55%)" : "hsla(0,0%,100%,0.25)",
                  }}
                />
              ))}
            </div>
          )}

          {/* CTA label */}
          <div className="flex justify-center">
            <span className="text-[10px] font-bold text-white/50">← スワイプでランキング切替 →</span>
          </div>
        </div>
      )}

      {/* Title overlay */}
      <div className="absolute top-1/4 left-0 right-0 flex flex-col items-center pointer-events-none px-8">
        <h2 className="text-2xl md:text-3xl font-black text-white drop-shadow-lg text-center leading-tight">
          {currentRestaurant.name}
        </h2>
        <span className="mt-2 text-xs font-bold px-3 py-1 rounded-full" style={{ background: "hsla(145,63%,42%,0.8)", color: "white" }}>
          今すぐ入れる🔥 タップで予約
        </span>
      </div>

      {/* Mute toggle */}
      <button onClick={() => setMuted(!muted)}
        className="absolute top-14 right-3 z-30 w-10 h-10 rounded-full flex items-center justify-center"
        style={{ background: "hsla(0,0%,0%,0.4)", backdropFilter: "blur(4px)" }}>
        {muted ? <VolumeX className="w-5 h-5 text-white" /> : <Volume2 className="w-5 h-5 text-white" />}
      </button>

      {/* Vertical nav */}
      <div className="absolute right-3 top-1/3 flex flex-col items-center gap-2 z-20">
        <button onClick={goPrev} className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: "hsla(0,0%,0%,0.3)" }}>
          <ChevronUp className="w-5 h-5 text-white" />
        </button>
        <div className="text-[10px] text-white/50 font-bold writing-vertical py-1">次の店</div>
        <button onClick={goNext} className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: "hsla(0,0%,0%,0.3)" }}>
          <ChevronDown className="w-5 h-5 text-white" />
        </button>
      </div>
    </div>
  );
};

export default VideoFeed;

import { Play, MapPin, Heart, Bookmark } from "lucide-react";

interface VideoCardProps {
  image: string;
  title: string;
  creator: string;
  location: string;
  views: string;
  saves?: string;
  tags?: string[];
  trending?: boolean;
  delay?: number;
}

const VideoCard = ({ image, title, creator, location, views, saves, tags = [], trending = false, delay = 0 }: VideoCardProps) => {
  return (
    <div
      className="group relative rounded-2xl overflow-hidden bg-card border border-border card-shadow cursor-pointer opacity-0 animate-fade-up hover:shadow-lg transition-all duration-300"
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* Thumbnail */}
      <div className="aspect-[3/4] relative overflow-hidden">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 via-foreground/10 to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />

        {/* Play button */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="w-14 h-14 rounded-full bg-primary/90 flex items-center justify-center backdrop-blur-sm shadow-lg">
            <Play className="w-6 h-6 text-primary-foreground ml-0.5" fill="currentColor" />
          </div>
        </div>

        {/* Actions */}
        <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button className="w-8 h-8 rounded-full bg-card/70 backdrop-blur-sm flex items-center justify-center hover:bg-card transition-colors">
            <Heart className="w-4 h-4 text-foreground" />
          </button>
          <button className="w-8 h-8 rounded-full bg-card/70 backdrop-blur-sm flex items-center justify-center hover:bg-card transition-colors">
            <Bookmark className="w-4 h-4 text-foreground" />
          </button>
        </div>

        {/* Discovery tags */}
        {tags.length > 0 && (
          <div className="absolute top-3 left-3 flex flex-col gap-1">
            {trending && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-warm-red/90 text-warm-red-foreground font-bold shadow-sm">
                🔥 Trending
              </span>
            )}
            {tags.slice(0, 2).map((tag) => (
              <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full bg-card/80 backdrop-blur-sm text-foreground font-medium shadow-sm">
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Duration badge */}
        <span className="absolute bottom-14 right-3 text-xs bg-foreground/60 backdrop-blur-sm px-2 py-0.5 rounded text-card">
          0:45
        </span>
      </div>

      {/* Info */}
      <div className="absolute bottom-0 left-0 right-0 p-3">
        <h3 className="text-sm font-semibold text-card truncate">{title}</h3>
        <p className="text-xs text-card/70 mt-0.5">@{creator}</p>
        <div className="flex items-center gap-2 mt-1.5 text-xs text-card/70">
          <span className="flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            {location}
          </span>
          <span>•</span>
          <span>{views}</span>
          {saves && (
            <>
              <span>•</span>
              <span>💾 {saves}</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default VideoCard;

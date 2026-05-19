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
      className="group relative rounded-2xl overflow-hidden bg-card cursor-pointer opacity-0 animate-fade-up hover:-translate-y-1 transition-all duration-300 shadow-bold"
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* Thumbnail */}
      <div className="aspect-video relative overflow-hidden bg-black">
        <img
          src={image}
          alt={title}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary/70 via-primary/20 to-transparent" />

        {/* Play button */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="w-14 h-14 rounded-full bg-accent flex items-center justify-center shadow-bold">
            <Play className="w-6 h-6 text-accent-foreground ml-0.5" fill="currentColor" />
          </div>
        </div>

        {/* Actions */}
        <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button className="w-8 h-8 rounded-full bg-card/80 backdrop-blur-sm flex items-center justify-center hover:bg-card transition-colors">
            <Heart className="w-4 h-4 text-card-foreground" />
          </button>
          <button className="w-8 h-8 rounded-full bg-card/80 backdrop-blur-sm flex items-center justify-center hover:bg-card transition-colors">
            <Bookmark className="w-4 h-4 text-card-foreground" />
          </button>
        </div>

        {/* Discovery tags */}
        <div className="absolute top-3 left-3 flex flex-col gap-1">
          {trending && (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-accent text-accent-foreground font-black shadow-sm">
              🔥 TRENDING
            </span>
          )}
          {tags.slice(0, 2).map((tag) => (
            <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full bg-success/90 text-success-foreground font-bold shadow-sm">
              {tag}
            </span>
          ))}
        </div>

        {/* Duration */}
        <span className="absolute bottom-14 right-3 text-xs bg-primary/70 backdrop-blur-sm px-2 py-0.5 rounded-full text-card font-bold">
          0:45
        </span>
      </div>

      {/* Info */}
      <div className="absolute bottom-0 left-0 right-0 p-3">
        <h3 className="text-sm font-bold text-card truncate">{title}</h3>
        <p className="text-xs text-card/70 mt-0.5 font-medium">@{creator}</p>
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

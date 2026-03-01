import { Play, MapPin, Heart } from "lucide-react";

interface VideoCardProps {
  image: string;
  title: string;
  creator: string;
  location: string;
  views: string;
  delay?: number;
}

const VideoCard = ({ image, title, creator, location, views, delay = 0 }: VideoCardProps) => {
  return (
    <div
      className="group relative rounded-lg overflow-hidden card-shadow cursor-pointer opacity-0 animate-fade-up"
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
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />

        {/* Play button */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="w-14 h-14 rounded-full bg-primary/90 flex items-center justify-center backdrop-blur-sm">
            <Play className="w-6 h-6 text-primary-foreground ml-0.5" fill="currentColor" />
          </div>
        </div>

        {/* Like button */}
        <button className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
          <Heart className="w-5 h-5 text-foreground/80 hover:text-primary transition-colors" />
        </button>

        {/* Duration badge */}
        <span className="absolute bottom-14 right-3 text-xs bg-background/70 backdrop-blur-sm px-2 py-0.5 rounded text-foreground/90">
          0:45
        </span>
      </div>

      {/* Info */}
      <div className="absolute bottom-0 left-0 right-0 p-3">
        <h3 className="text-sm font-semibold text-foreground truncate">{title}</h3>
        <p className="text-xs text-muted-foreground mt-0.5">@{creator}</p>
        <div className="flex items-center gap-2 mt-1.5 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            {location}
          </span>
          <span>•</span>
          <span>{views}</span>
        </div>
      </div>
    </div>
  );
};

export default VideoCard;

import { MapPin, Phone, Clock, Star, ExternalLink, Map } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface GoogleInfoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  shopName: string;
  rating?: number;
  description?: string;
  address?: string;
  phone?: string;
  hours?: string;
  googleMapsUrl?: string | null;
  googlePlaceId?: string | null;
}

const GoogleInfoModal = ({
  open,
  onOpenChange,
  shopName,
  rating,
  description,
  address,
  phone,
  hours,
  googleMapsUrl,
  googlePlaceId,
}: GoogleInfoModalProps) => {
  const hasMap = !!googleMapsUrl;

  // TODO: Replace this hardcoded check with a per-store `mapEmbedUrl` field in store data
  const isGoroichi = shopName.toLowerCase().includes("goroichi");

  const getEmbedUrl = (_url: string) => {
    // Hardcoded embed URL for Goroichi (visual test only)
    if (isGoroichi) {
      return "https://www.google.com/maps?q=44%20M%C3%AA%20Linh%2C%20Ph%C6%B0%E1%BB%9Dng%2019%2C%20B%C3%ACnh%20Th%E1%BA%A1nh%2C%20H%E1%BB%93%20Ch%C3%AD%20Minh%20City&z=16&output=embed";
    }
    const encodedQuery = encodeURIComponent(shopName + " " + (address || ""));
    return `https://maps.google.com/maps?q=${encodedQuery}&output=embed`;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg p-0 gap-0 rounded-2xl border-none overflow-hidden">
        {/* Header */}
        <div className="p-6 pb-4 border-b border-border/50">
          <DialogHeader>
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <DialogTitle className="text-xl font-black text-foreground mb-1">
                  {shopName}
                </DialogTitle>
                {rating && (
                  <div className="flex items-center gap-1.5 mb-2">
                    <div className="flex items-center gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < Math.floor(rating)
                              ? "fill-yellow-400 text-yellow-400"
                              : "text-muted"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-sm font-bold text-foreground">{rating}</span>
                    {googlePlaceId && (
                      <span className="text-[10px] text-muted-foreground ml-1">
                        Googleレビューを見る
                      </span>
                    )}
                  </div>
                )}
                {description && (
                  <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                    {description}
                  </p>
                )}
              </div>
            </div>
          </DialogHeader>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {/* Info items */}
          <div className="space-y-3">
            {address && (
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                <span className="text-sm text-foreground">{address}</span>
              </div>
            )}
            {phone && (
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-primary shrink-0" />
                <a href={`tel:${phone}`} className="text-sm text-foreground hover:text-primary transition-colors">
                  {phone}
                </a>
              </div>
            )}
            {hours && (
              <div className="flex items-center gap-3">
                <Clock className="w-4 h-4 text-primary shrink-0" />
                <span className="text-sm text-foreground">{hours}</span>
              </div>
            )}
          </div>

          {/* Map embed */}
          <div className="rounded-xl overflow-hidden border border-border/50 bg-muted/30">
            {/* TODO: Replace isGoroichi check with per-store mapEmbedUrl field */}
            {(hasMap || isGoroichi) ? (
              <iframe
                src={getEmbedUrl(googleMapsUrl || "")}
                width="100%"
                height="260"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title={`${shopName}の地図`}
                className="block w-full"
              />
            ) : (
              <div className="h-[260px] flex flex-col items-center justify-center gap-3 text-muted-foreground">
                <Map className="w-10 h-10 opacity-30" />
                <p className="text-sm">地図情報がありません</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 pt-2">
          {(hasMap || isGoroichi) ? (
            <Button
              onClick={() => {
                // TODO: Use per-store google_maps_url when available
                const url = googleMapsUrl || "https://www.google.com/maps/search/44+Mê+Linh,+Phường+19,+Bình+Thạnh,+Hồ+Chí+Minh+City";
                window.open(url, "_blank", "noopener,noreferrer");
              }}
              className="w-full py-5 rounded-xl text-sm font-bold gap-2"
            >
              <ExternalLink className="w-4 h-4" />
              Google Mapsで開く
            </Button>
          ) : (
            <div className="text-center py-3 rounded-xl bg-muted/50 text-sm text-muted-foreground">
              Google情報は現在利用できません
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default GoogleInfoModal;

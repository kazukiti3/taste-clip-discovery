import { useState } from "react";
import { X, Star, MapPin, Clock, Phone, Users, ThumbsUp, Play, Volume2, VolumeX, ExternalLink } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import ReservationModal from "@/components/ReservationModal";
import GoogleInfoModal from "@/components/GoogleInfoModal";

import interiorImg1 from "@/assets/restaurant-interior-1.jpg";
import interiorImg2 from "@/assets/restaurant-interior-2.jpg";

interface Restaurant {
  id: number;
  name: string;
  image: string;
  area: string;
  rating: number;
  price: string;
  shopId?: string;
}

interface RestaurantDetailModalProps {
  restaurant: Restaurant | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const interiorImages: Record<number, string> = {
  1: interiorImg1,
  2: interiorImg2,
  3: interiorImg1,
  4: interiorImg2,
  5: interiorImg1,
  6: interiorImg2,
};

const restaurantDetails: Record<number, {
  description: string;
  hours: string;
  phone: string;
  seats: number;
  avgPrice: string;
  categories: string[];
  reviews: { user: string; avatar: string; rating: number; comment: string; date: string }[];
}> = {
  1: {
    description: "羽田空港第1ターミナル3階にある本格和食レストラン。旅の始まりにふさわしい、こだわりの定食メニューが人気です。",
    hours: "6:00〜22:00（L.O. 21:30）",
    phone: "03-1234-5678",
    seats: 48,
    avgPrice: "¥1,200〜¥1,800",
    categories: ["和食", "定食", "天ぷら"],
    reviews: [
      { user: "田中太郎", avatar: "🧑", rating: 5, comment: "フライト前に立ち寄りました。天ぷら定食が絶品！サクサクで最高でした。", date: "2026年2月" },
      { user: "佐藤花子", avatar: "👩", rating: 4, comment: "朝早くから開いているので助かります。味噌汁が美味しい。", date: "2026年1月" },
      { user: "鈴木一郎", avatar: "👨", rating: 5, comment: "空港とは思えないクオリティ。また来ます！", date: "2025年12月" },
    ],
  },
  2: {
    description: "空港地下にひっそりと佇むラーメン専門店。濃厚な豚骨スープと自家製麺が自慢の一杯。",
    hours: "7:00〜21:00（L.O. 20:30）",
    phone: "03-2345-6789",
    seats: 24,
    avgPrice: "¥950〜¥1,400",
    categories: ["ラーメン", "つけ麺", "餃子"],
    reviews: [
      { user: "高橋健太", avatar: "🧑", rating: 5, comment: "ここのラーメンを食べるために早めに空港に来ます。スープが最高！", date: "2026年3月" },
      { user: "渡辺美咲", avatar: "👩", rating: 4, comment: "つけ麺も美味しい。ボリュームたっぷりで満足感あり。", date: "2026年2月" },
      { user: "伊藤大輝", avatar: "👨", rating: 4, comment: "餃子もおすすめ。ビールとの相性抜群です。", date: "2026年1月" },
    ],
  },
  3: {
    description: "国際線ターミナルにあるおしゃれなカフェ＆バー。世界各国のビールとコーヒーを楽しめます。",
    hours: "5:30〜23:00",
    phone: "03-3456-7890",
    seats: 36,
    avgPrice: "¥800〜¥2,000",
    categories: ["カフェ", "バー", "軽食"],
    reviews: [
      { user: "山田理恵", avatar: "👩", rating: 5, comment: "深夜便の前にゆっくりできる最高のスポット。雰囲気も素敵。", date: "2026年3月" },
      { user: "中村翔太", avatar: "🧑", rating: 4, comment: "クラフトビールの種類が豊富。おつまみも美味しい。", date: "2026年2月" },
      { user: "小林さくら", avatar: "👩", rating: 5, comment: "Wi-Fiもあって仕事もできる。カフェラテが絶品です。", date: "2026年1月" },
    ],
  },
  4: {
    description: "新鮮なネタを職人が握る本格寿司店。築地直送の魚介と丁寧な仕事が光る名店です。",
    hours: "10:00〜21:00（L.O. 20:30）",
    phone: "03-4567-8901",
    seats: 18,
    avgPrice: "¥2,500〜¥5,000",
    categories: ["寿司", "海鮮", "日本酒"],
    reviews: [
      { user: "木村正義", avatar: "🧑", rating: 5, comment: "空港でこのレベルの寿司が食べられるとは驚き。特にマグロが最高。", date: "2026年3月" },
      { user: "松本由美", avatar: "👩", rating: 5, comment: "大将が気さくで楽しい。おまかせコースがおすすめです。", date: "2026年2月" },
      { user: "井上達也", avatar: "👨", rating: 4, comment: "日本酒の品揃えも良い。旅の締めくくりに最適。", date: "2026年1月" },
    ],
  },
  5: {
    description: "行列のできる天丼専門店。サクサクの天ぷらとタレの絶妙なバランスが人気の秘密。",
    hours: "8:00〜21:00（L.O. 20:30）",
    phone: "03-5678-9012",
    seats: 30,
    avgPrice: "¥1,100〜¥1,600",
    categories: ["天丼", "和食", "丼もの"],
    reviews: [
      { user: "清水健一", avatar: "🧑", rating: 5, comment: "この値段でこのボリューム！コスパ最高の天丼です。", date: "2026年3月" },
      { user: "加藤美樹", avatar: "👩", rating: 4, comment: "いつも混んでるけど回転が早い。味は間違いなし。", date: "2026年2月" },
      { user: "吉田翼", avatar: "👨", rating: 5, comment: "海老天が大きくてプリプリ。タレも甘すぎずちょうどいい。", date: "2026年1月" },
    ],
  },
  6: {
    description: "A5ランクの和牛を炭火で楽しめる焼肉レストラン。特別な日にぴったりの贅沢空間。",
    hours: "11:00〜22:00（L.O. 21:00）",
    phone: "03-6789-0123",
    seats: 42,
    avgPrice: "¥3,000〜¥8,000",
    categories: ["焼肉", "和牛", "韓国料理"],
    reviews: [
      { user: "藤田雄大", avatar: "🧑", rating: 5, comment: "A5和牛が口の中でとろける。最高の焼肉体験でした。", date: "2026年3月" },
      { user: "三浦あかり", avatar: "👩", rating: 5, comment: "接客も素晴らしい。特別な日の利用におすすめ。", date: "2026年2月" },
      { user: "岡田拓海", avatar: "👨", rating: 4, comment: "タン塩が絶品。ランチはお得なセットもあります。", date: "2026年1月" },
    ],
  },
};

const sampleVideos: Record<number, string> = {
  1: "https://videos.pexels.com/video-files/3195394/3195394-sd_640_360_25fps.mp4",
  2: "https://videos.pexels.com/video-files/3298572/3298572-sd_640_360_25fps.mp4",
  3: "https://videos.pexels.com/video-files/3252637/3252637-sd_640_360_25fps.mp4",
  4: "https://videos.pexels.com/video-files/3195394/3195394-sd_640_360_25fps.mp4",
  5: "https://videos.pexels.com/video-files/3298572/3298572-sd_640_360_25fps.mp4",
  6: "https://videos.pexels.com/video-files/3252637/3252637-sd_640_360_25fps.mp4",
};

const foodVideos: Record<number, string> = {
  1: "https://videos.pexels.com/video-files/3298572/3298572-sd_640_360_25fps.mp4",
  2: "https://videos.pexels.com/video-files/3195394/3195394-sd_640_360_25fps.mp4",
  3: "https://videos.pexels.com/video-files/3195394/3195394-sd_640_360_25fps.mp4",
  4: "https://videos.pexels.com/video-files/3252637/3252637-sd_640_360_25fps.mp4",
  5: "https://videos.pexels.com/video-files/3252637/3252637-sd_640_360_25fps.mp4",
  6: "https://videos.pexels.com/video-files/3298572/3298572-sd_640_360_25fps.mp4",
};

const RestaurantDetailModal = ({ restaurant, open, onOpenChange }: RestaurantDetailModalProps) => {
  const [heroPlaying, setHeroPlaying] = useState(false);
  const [heroMuted, setHeroMuted] = useState(true);
  const [foodPlaying, setFoodPlaying] = useState(false);
  const [reservationOpen, setReservationOpen] = useState(false);
  const [googleInfoOpen, setGoogleInfoOpen] = useState(false);

  if (!restaurant) return null;

  const details = restaurantDetails[restaurant.id] || restaurantDetails[1];
  const interior = interiorImages[restaurant.id] || interiorImg1;
  const heroVideo = sampleVideos[restaurant.id] || sampleVideos[1];
  const foodVideo = foodVideos[restaurant.id] || foodVideos[1];

  return (
    <>
    <Dialog open={open} onOpenChange={(o) => { setHeroPlaying(false); setFoodPlaying(false); onOpenChange(o); }}>
      <DialogContent className="max-w-3xl max-h-[90vh] p-0 gap-0 rounded-2xl border-none overflow-hidden">
        {/* Sticky close button - always visible */}
        <button
          onClick={() => onOpenChange(false)}
          className="fixed top-3 right-3 z-[60] w-10 h-10 rounded-full flex items-center justify-center transition-colors"
          style={{
            background: "hsla(0, 0%, 0%, 0.6)",
            backdropFilter: "blur(8px)",
            border: "1px solid hsla(0, 0%, 100%, 0.15)",
          }}
        >
          <X className="w-5 h-5 text-white" />
        </button>

        <div className="overflow-y-auto max-h-[90vh]">
        {/* Hero video/image section */}
        <div className="relative h-64 sm:h-80 bg-black">
          {heroPlaying ? (
            <video
              src={heroVideo}
              autoPlay
              loop
              muted={heroMuted}
              playsInline
              className="w-full h-full object-cover"
            />
          ) : (
            <img src={interior} alt={`${restaurant.name}`} className="w-full h-full object-cover" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent pointer-events-none" />

          {/* Play button overlay */}
          {!heroPlaying && (
            <button
              onClick={() => setHeroPlaying(true)}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center hover:bg-white/30 transition-all hover:scale-110"
            >
              <Play className="w-7 h-7 text-white fill-white" />
            </button>
          )}

          {/* Mute toggle when playing */}
          {heroPlaying && (
            <button
              onClick={() => setHeroMuted(!heroMuted)}
              className="absolute top-4 left-4 w-9 h-9 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center hover:bg-black/60 transition-colors"
            >
              {heroMuted ? <VolumeX className="w-4 h-4 text-white" /> : <Volume2 className="w-4 h-4 text-white" />}
            </button>
          )}
          <div className="absolute bottom-0 left-0 right-0 p-6">
            <div className="flex items-center gap-2 mb-2">
              {details.categories.map((cat) => (
                <span key={cat} className="px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-sm text-white text-xs font-medium">
                  {cat}
                </span>
              ))}
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white mb-1">{restaurant.name}</h2>
            <div className="flex items-center gap-3 text-white/80 text-sm">
              <div className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                <span>{restaurant.area}</span>
              </div>
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3.5 h-3.5 ${i < Math.floor(restaurant.rating) ? "fill-yellow-400 text-yellow-400" : "text-white/30"}`}
                  />
                ))}
                <span className="font-bold text-white ml-1">{restaurant.rating}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 space-y-3">
          {/* Description */}
          <p className="text-xs text-muted-foreground leading-relaxed">{details.description}</p>

          {/* Info grid - 3 columns, full text visible */}
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-muted/50 rounded-lg p-3">
              <Clock className="w-4 h-4 mb-1 text-primary" />
              <p className="text-[9px] text-muted-foreground">営業時間</p>
              <p className="text-[11px] font-bold text-foreground leading-tight mt-0.5">{details.hours}</p>
            </div>
            <div className="bg-muted/50 rounded-lg p-3">
              <Star className="w-4 h-4 mb-1 text-primary" />
              <p className="text-[9px] text-muted-foreground">予算</p>
              <p className="text-[11px] font-bold text-foreground leading-tight mt-0.5">{details.avgPrice}</p>
            </div>
            <div className="bg-muted/50 rounded-lg p-3">
              <Users className="w-4 h-4 mb-1 text-primary" />
              <p className="text-[9px] text-muted-foreground">席数</p>
              <p className="text-[11px] font-bold text-foreground leading-tight mt-0.5">{details.seats}席</p>
            </div>
          </div>

          {/* Reservation button - moved up */}
          <Button
            onClick={() => setReservationOpen(true)}
            className="w-full py-5 rounded-xl text-base font-black bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg"
          >
            今すぐ予約
          </Button>

          {/* Google info */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setGoogleInfoOpen(true);
            }}
            className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-primary/10 hover:bg-primary/20 border border-primary/20 transition-colors text-sm font-bold text-primary"
          >
            <ExternalLink className="w-4 h-4" />
            Googleで詳細を見る
          </button>

          {/* Food video + price */}
          <div className="flex items-center gap-4 bg-accent/10 rounded-xl p-4 border border-accent/20">
            <div className="relative w-24 h-24 rounded-lg overflow-hidden shrink-0 shadow-md bg-black">
              {foodPlaying ? (
                <video
                  src={foodVideo}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : (
                <>
                  <img src={restaurant.image} alt={restaurant.name} className="w-full h-full object-cover" />
                  <button
                    onClick={() => setFoodPlaying(true)}
                    className="absolute inset-0 flex items-center justify-center bg-black/30 hover:bg-black/40 transition-colors"
                  >
                    <Play className="w-6 h-6 text-white fill-white" />
                  </button>
                </>
              )}
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">人気メニューの価格帯</p>
              <p className="text-2xl font-black text-foreground">{restaurant.price}</p>
              <p className="text-xs text-muted-foreground mt-0.5">〜 平均 {details.avgPrice}</p>
            </div>
          </div>

          {/* User reviews */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <ThumbsUp className="w-4 h-4 text-primary" />
              <h3 className="text-base font-black text-foreground">みんなの声</h3>
              <span className="text-xs text-muted-foreground">({details.reviews.length}件)</span>
            </div>
            <div className="space-y-3">
              {details.reviews.map((review, i) => (
                <div key={i} className="bg-muted/30 rounded-xl p-4 border border-border/50">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{review.avatar}</span>
                      <span className="text-sm font-bold text-foreground">{review.user}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, si) => (
                        <Star
                          key={si}
                          className={`w-3 h-3 ${si < review.rating ? "fill-yellow-400 text-yellow-400" : "text-muted"}`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-foreground/80 leading-relaxed">{review.comment}</p>
                  <p className="text-[10px] text-muted-foreground mt-2">{review.date}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
        </div>
      </DialogContent>
    </Dialog>

    {/* Reservation modal */}
    <ReservationModal
      restaurantName={restaurant.name}
      shopId={restaurant.shopId}
      open={reservationOpen}
      onOpenChange={setReservationOpen}
    />

    {/* Google info modal */}
    <GoogleInfoModal
      open={googleInfoOpen}
      onOpenChange={setGoogleInfoOpen}
      shopName={restaurant.name}
      rating={restaurant.rating}
      description={details.description}
      phone={details.phone}
      hours={details.hours}
    />
    </>
  );
};

export default RestaurantDetailModal;

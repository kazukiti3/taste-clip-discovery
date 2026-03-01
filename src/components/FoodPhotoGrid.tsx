import { Camera } from "lucide-react";
import foodThumb1 from "@/assets/food-thumb-1.jpg";
import foodThumb2 from "@/assets/food-thumb-2.jpg";
import foodThumb3 from "@/assets/food-thumb-3.jpg";
import foodThumb4 from "@/assets/food-thumb-4.jpg";
import foodThumb5 from "@/assets/food-thumb-5.jpg";
import foodThumb6 from "@/assets/food-thumb-6.jpg";

const photos = [
  { image: foodThumb1, label: "握り寿司", location: "銀座" },
  { image: foodThumb4, label: "A5和牛", location: "渋谷" },
  { image: foodThumb2, label: "たこ焼き", location: "大阪" },
  { image: foodThumb3, label: "抹茶ラテ", location: "京都" },
  { image: foodThumb5, label: "季節のパフェ", location: "原宿" },
  { image: foodThumb6, label: "手打ちうどん", location: "香川" },
];

const FoodPhotoGrid = () => {
  return (
    <section className="px-6 md:px-12 lg:px-20 py-16">
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 mb-3 px-3 py-1 rounded-full bg-accent/15 border border-accent/25">
          <Camera className="w-3.5 h-3.5 text-accent-foreground" />
          <span className="text-xs font-medium text-accent-foreground">今日のおすすめ</span>
        </div>
        <h2 className="text-2xl md:text-3xl font-black text-foreground">
          見るだけで<span className="text-gradient-warm">お腹が減る</span>
        </h2>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-w-4xl mx-auto">
        {photos.map((p, i) => (
          <div
            key={i}
            className={`relative rounded-2xl overflow-hidden group cursor-pointer opacity-0 animate-fade-up ${
              i === 0 ? "md:row-span-2" : ""
            }`}
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <div className={`${i === 0 ? "aspect-[3/4] md:aspect-auto md:h-full" : "aspect-square"}`}>
              <img
                src={p.image}
                alt={p.label}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-foreground/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-2 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300">
              <p className="text-sm font-bold text-card">{p.label}</p>
              <p className="text-xs text-card/80">📍 {p.location}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default FoodPhotoGrid;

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

// Duplicate for seamless scroll
const allPhotos = [...photos, ...photos];

const FoodPhotoGrid = () => {
  return (
    <section id="food-grid" className="py-16 section-dark overflow-hidden">
      <div className="text-center mb-10 px-6">
        <h2 className="text-3xl md:text-4xl font-black text-card tracking-tight">
          📸 今日の<span className="text-accent">おすすめ</span>
        </h2>
      </div>

      {/* Auto-scrolling strip */}
      <div className="relative">
        <div className="flex gap-4 animate-scroll-strip" style={{ width: 'max-content' }}>
          {allPhotos.map((p, i) => (
            <div
              key={i}
              className="relative w-64 h-80 rounded-2xl overflow-hidden flex-shrink-0 group cursor-pointer"
            >
              <img
                src={p.image}
                alt={p.label}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-2 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300">
                <p className="text-base font-black text-card">{p.label}</p>
                <p className="text-sm text-card/80 font-medium">📍 {p.location}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FoodPhotoGrid;

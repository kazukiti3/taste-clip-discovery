import { User } from "lucide-react";

const creators = [
  { id: 1, name: "taro_eats", handle: "@taro_eats", avatar: null },
  { id: 2, name: "yuki_food", handle: "@yuki_food", avatar: null },
  { id: 3, name: "miku_gourmet", handle: "@miku_gourmet", avatar: null },
  { id: 4, name: "ken_ramen", handle: "@ken_ramen", avatar: null },
  { id: 5, name: "sakura_cafe", handle: "@sakura_cafe", avatar: null },
  { id: 6, name: "hiro_sushi", handle: "@hiro_sushi", avatar: null },
  { id: 7, name: "rina_sweets", handle: "@rina_sweets", avatar: null },
  { id: 8, name: "daisuke_bbq", handle: "@daisuke_bbq", avatar: null },
];

const CreatorStrip = () => {
  return (
    <section className="section-dark px-4 md:px-12 lg:px-20 py-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-6 overflow-x-auto scrollbar-hide py-2">
          {creators.map((c) => (
            <button
              key={c.id}
              className="flex flex-col items-center gap-1.5 shrink-0 group cursor-pointer"
            >
              <div className="w-12 h-12 rounded-full bg-white/10 border-2 border-white/20 flex items-center justify-center group-hover:border-primary group-hover:bg-white/20 transition-all">
                <User className="w-5 h-5 text-white/60 group-hover:text-primary transition-colors" />
              </div>
              <div className="text-center">
                <p className="text-[10px] font-bold text-white/90 truncate max-w-[64px]">{c.name}</p>
                <p className="text-[9px] text-white/50">{c.handle}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CreatorStrip;

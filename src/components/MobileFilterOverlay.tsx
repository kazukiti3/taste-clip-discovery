import { useState } from "react";
import { MapPin, ChevronDown, X } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";

interface Area {
  id: string;
  label: string;
}

interface SubLocation {
  id: string;
  label: string;
}

interface Genre {
  id: string;
  label: string;
}

interface MobileFilterOverlayProps {
  areas: Area[];
  selectedArea: string;
  subLocations: SubLocation[];
  selectedSubLocation: string;
  genres: Genre[];
  onAreaChange: (id: string) => void;
  onSubLocationChange: (id: string) => void;
}

const MobileFilterOverlay = ({
  areas,
  selectedArea,
  subLocations,
  selectedSubLocation,
  genres,
  onAreaChange,
  onSubLocationChange,
}: MobileFilterOverlayProps) => {
  const [open, setOpen] = useState(false);

  const areaLabel = areas.find(a => a.id === selectedArea)?.label || "";
  const subLabel = subLocations.find(s => s.id === selectedSubLocation)?.label || "";

  return (
    <>
      {/* Compact chips on video */}
      <div className="absolute top-3 left-3 z-30 flex items-center gap-1.5 lg:hidden">
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-bold text-white transition-all"
          style={{
            background: "hsla(0, 0%, 0%, 0.5)",
            backdropFilter: "blur(8px)",
            border: "1px solid hsla(0, 0%, 100%, 0.15)",
          }}
        >
          <MapPin className="w-3 h-3" />
          {areaLabel}
          <ChevronDown className="w-3 h-3 opacity-60" />
        </button>
        {subLabel && (
          <span
            className="px-2 py-1.5 rounded-full text-[11px] font-bold text-white/80"
            style={{
              background: "hsla(0, 0%, 0%, 0.4)",
              backdropFilter: "blur(8px)",
              border: "1px solid hsla(0, 0%, 100%, 0.1)",
            }}
          >
            {subLabel}
          </span>
        )}
      </div>

      {/* Bottom sheet */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" className="rounded-t-2xl section-dark border-white/10 max-h-[70vh]">
          <SheetHeader>
            <SheetTitle className="text-white text-left">エリア・ジャンルを選択</SheetTitle>
          </SheetHeader>

          <div className="mt-4 space-y-5 pb-6 overflow-y-auto">
            {/* Areas */}
            <div>
              <h4 className="text-xs font-bold text-white/50 mb-2 tracking-wider">エリア</h4>
              <div className="flex flex-wrap gap-2">
                {areas.map((a) => (
                  <button
                    key={a.id}
                    onClick={() => { onAreaChange(a.id); }}
                    className="px-4 py-2 rounded-xl text-sm font-bold transition-all"
                    style={{
                      background: selectedArea === a.id ? "hsl(45 100% 50%)" : "hsla(0, 0%, 100%, 0.08)",
                      color: selectedArea === a.id ? "hsl(0 0% 7%)" : "hsl(0 0% 80%)",
                    }}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Sub-locations */}
            {subLocations.length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-white/50 mb-2 tracking-wider">場所</h4>
                <div className="flex flex-wrap gap-2">
                  {subLocations.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => { onSubLocationChange(s.id); setOpen(false); }}
                      className="px-3 py-2 rounded-lg text-sm font-bold transition-all"
                      style={{
                        background: selectedSubLocation === s.id ? "hsla(0, 0%, 100%, 0.2)" : "hsla(0, 0%, 100%, 0.06)",
                        color: selectedSubLocation === s.id ? "hsl(0 0% 100%)" : "hsl(0 0% 60%)",
                      }}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Genres */}
            <div>
              <h4 className="text-xs font-bold text-white/50 mb-2 tracking-wider">ジャンル</h4>
              <div className="flex flex-wrap gap-2">
                {genres.map((g) => (
                  <button
                    key={g.id}
                    className="px-3 py-2 rounded-lg text-sm font-bold transition-all text-white/70 hover:text-white"
                    style={{
                      background: "hsla(0, 0%, 100%, 0.06)",
                      border: "1px solid hsla(0, 0%, 100%, 0.1)",
                    }}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
};

export default MobileFilterOverlay;

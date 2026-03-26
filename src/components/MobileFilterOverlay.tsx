import { useState } from "react";
import { UtensilsCrossed, ChevronDown } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";

interface Genre {
  id: string;
  label: string;
}

interface MobileFilterOverlayProps {
  areas: { id: string; label: string }[];
  selectedArea: string;
  subLocations: { id: string; label: string }[];
  selectedSubLocation: string;
  genres: Genre[];
  onAreaChange: (id: string) => void;
  onSubLocationChange: (id: string) => void;
  onGenreSelect?: (id: string | null) => void;
}

const MobileFilterOverlay = ({
  genres,
  onGenreSelect,
}: MobileFilterOverlayProps) => {
  const [open, setOpen] = useState(false);
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex-1 flex items-center justify-center gap-1.5 h-11 rounded-xl text-xs font-bold text-white transition-all"
        style={{
          background: "hsla(0, 0%, 100%, 0.12)",
          border: "1px solid hsla(0, 0%, 100%, 0.15)",
        }}
      >
        <UtensilsCrossed className="w-4 h-4" />
        {selectedGenre ? genres.find(g => g.id === selectedGenre)?.label : "ジャンル"}
        <ChevronDown className="w-3 h-3 opacity-60" />
      </button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" className="rounded-t-2xl section-dark border-white/10 max-h-[70vh]">
          <SheetHeader>
            <SheetTitle className="text-white text-left">ジャンルを選択</SheetTitle>
          </SheetHeader>

          <div className="mt-3 pb-6 overflow-y-auto">
            <div className="flex flex-wrap gap-2">
              {/* Clear filter */}
              <button
                onClick={() => {
                  setSelectedGenre(null);
                  onGenreSelect?.(null);
                  setOpen(false);
                }}
                className="px-4 py-2.5 rounded-xl text-sm font-bold transition-all"
                style={{
                  background: !selectedGenre ? "hsl(45, 100%, 50%)" : "hsla(0, 0%, 100%, 0.08)",
                  color: !selectedGenre ? "hsl(0, 0%, 7%)" : "hsla(0, 0%, 100%, 0.7)",
                  border: `1px solid ${!selectedGenre ? "hsl(45, 100%, 50%)" : "hsla(0, 0%, 100%, 0.1)"}`,
                }}
              >
                すべて
              </button>
              {genres.map((g) => {
                const isActive = selectedGenre === g.id;
                return (
                  <button
                    key={g.id}
                    onClick={() => {
                      const newVal = isActive ? null : g.id;
                      setSelectedGenre(newVal);
                      onGenreSelect?.(newVal);
                      setOpen(false);
                    }}
                    className="px-4 py-2.5 rounded-xl text-sm font-bold transition-all"
                    style={{
                      background: isActive ? "hsl(45, 100%, 50%)" : "hsla(0, 0%, 100%, 0.08)",
                      color: isActive ? "hsl(0, 0%, 7%)" : "hsla(0, 0%, 100%, 0.7)",
                      border: `1px solid ${isActive ? "hsl(45, 100%, 50%)" : "hsla(0, 0%, 100%, 0.1)"}`,
                    }}
                  >
                    {g.label}
                  </button>
                );
              })}
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
};

export default MobileFilterOverlay;

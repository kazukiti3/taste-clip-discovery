import { useState } from "react";
import { useCameraDevices, useCameraCaptures } from "@/hooks/useCameraDevices";
import { Loader2, RefreshCw, Image, Camera } from "lucide-react";

interface Props {
  shopId: string;
}

const CaptureGallery = ({ shopId }: Props) => {
  const { devices } = useCameraDevices(shopId);
  const [filterDeviceId, setFilterDeviceId] = useState<string | null>(null);
  const { captures, isLoading, refetch } = useCameraCaptures(shopId, filterDeviceId);

  const activeDevices = devices.filter((d) => d.is_active);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-black text-foreground flex items-center gap-2">
          <Image className="w-4 h-4" /> Capture Gallery
        </h2>
        <button onClick={() => refetch()} className="p-2 rounded-lg hover:bg-muted transition-colors">
          <RefreshCw className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>

      {/* Device filter tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        <button
          onClick={() => setFilterDeviceId(null)}
          className={`flex-shrink-0 px-3 py-2 rounded-lg text-xs font-bold transition-all ${
            filterDeviceId === null
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:text-foreground"
          }`}
        >
          All Devices
        </button>
        {activeDevices.map((d) => (
          <button
            key={d.id}
            onClick={() => setFilterDeviceId(d.id)}
            className={`flex-shrink-0 px-3 py-2 rounded-lg text-xs font-bold transition-all ${
              filterDeviceId === d.id
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            {d.device_name}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : captures.length === 0 ? (
        <div className="bg-card rounded-xl border border-dashed border-border p-8 text-center">
          <Camera className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-sm font-bold text-muted-foreground">No captures yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {captures.map((c) => {
            const device = devices.find((d) => d.id === c.device_id);
            return (
              <div key={c.id} className="bg-card rounded-xl border border-border overflow-hidden">
                <div className="aspect-video bg-muted relative">
                  <img src={c.image_url} alt="" className="w-full h-full object-cover" />
                  <span className={`absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded text-[8px] font-bold ${
                    c.status === "uploaded" ? "bg-green-500 text-white" : "bg-red-500 text-white"
                  }`}>
                    {c.status}
                  </span>
                </div>
                <div className="p-2">
                  <p className="text-[10px] font-bold text-foreground truncate">
                    {device?.device_name || "Unknown"}
                  </p>
                  <p className="text-[9px] text-muted-foreground">
                    {new Date(c.captured_at).toLocaleString("ja-JP")}
                  </p>
                  <p className="text-[9px] text-muted-foreground capitalize">{c.source_type}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CaptureGallery;

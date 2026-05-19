import SmartImage from "@/components/ui/SmartImage";
import { useState, useCallback } from "react";
import { useCameraDevices, useCameraCaptures } from "@/hooks/useCameraDevices";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, RefreshCw, Image, Camera, ScanSearch } from "lucide-react";
import { toast } from "sonner";

interface Props {
  shopId: string;
}

interface VisionState {
  vision_status?: string;
  vision_has_person?: boolean;
  vision_person_count?: number;
  vision_error_message?: string;
}

const CaptureGallery = ({ shopId }: Props) => {
  const { devices } = useCameraDevices(shopId);
  const [filterDeviceId, setFilterDeviceId] = useState<string | null>(null);
  const { captures, isLoading, refetch } = useCameraCaptures(shopId, filterDeviceId);
  const [processingIds, setProcessingIds] = useState<Set<string>>(new Set());
  const [localVision, setLocalVision] = useState<Record<string, VisionState>>({});

  const activeDevices = devices.filter((d) => d.is_active);

  const analyzeCapture = useCallback(async (captureId: string, imageUrl: string) => {
    setProcessingIds((prev) => new Set(prev).add(captureId));
    setLocalVision((prev) => ({
      ...prev,
      [captureId]: { vision_status: "processing" },
    }));

    try {
      // Set processing status in DB
      await supabase
        .from("camera_captures" as any)
        .update({ vision_status: "processing", vision_error_message: null } as any)
        .eq("id", captureId);

      const { data, error } = await supabase.functions.invoke("analyze-capture", {
        body: { captureId, imageUrl },
      });

      if (error) throw new Error(error.message);

      setLocalVision((prev) => ({
        ...prev,
        [captureId]: {
          vision_status: "done",
          vision_has_person: data.hasPerson,
          vision_person_count: data.personCount,
        },
      }));
      toast.success("解析完了");
    } catch (err: any) {
      setLocalVision((prev) => ({
        ...prev,
        [captureId]: {
          vision_status: "error",
          vision_error_message: err.message,
        },
      }));
      toast.error("解析エラー: " + err.message);
    } finally {
      setProcessingIds((prev) => {
        const next = new Set(prev);
        next.delete(captureId);
        return next;
      });
    }
  }, []);

  const getVisionDisplay = (capture: any) => {
    const local = localVision[capture.id];
    const status = local?.vision_status || capture.vision_status || "pending";
    const count = local?.vision_person_count ?? capture.vision_person_count;
    const errorMsg = local?.vision_error_message || capture.vision_error_message;

    switch (status) {
      case "processing":
        return <span className="text-[9px] text-yellow-500 font-bold">解析中...</span>;
      case "done":
        return (
          <span className={`text-[9px] font-bold ${count > 0 ? "text-green-500" : "text-muted-foreground"}`}>
            人: {count}名
          </span>
        );
      case "error":
        return (
          <span className="text-[9px] text-red-500 font-bold" title={errorMsg}>
            解析エラー
          </span>
        );
      default:
        return <span className="text-[9px] text-muted-foreground">未解析</span>;
    }
  };

  const getButtonLabel = (capture: any) => {
    const local = localVision[capture.id];
    const status = local?.vision_status || capture.vision_status || "pending";
    if (status === "done" || status === "error") return "再解析";
    return "解析";
  };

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
          {captures.map((c: any) => {
            const device = devices.find((d) => d.id === c.device_id);
            const isProcessing = processingIds.has(c.id);
            return (
              <div key={c.id} className="bg-card rounded-xl border border-border overflow-hidden">
                <div className="aspect-video bg-muted relative">
                  <SmartImage src={c.image_url} alt="" width={400} className="w-full h-full" />
                  <span className={`absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded text-[8px] font-bold ${
                    c.status === "uploaded" ? "bg-green-500 text-white" : "bg-red-500 text-white"
                  }`}>
                    {c.status}
                  </span>
                </div>
                <div className="p-2 space-y-1">
                  <p className="text-[10px] font-bold text-foreground truncate">
                    {device?.device_name || "Unknown"}
                  </p>
                  <p className="text-[9px] text-muted-foreground">
                    {new Date(c.captured_at).toLocaleString("ja-JP")}
                  </p>
                  <p className="text-[9px] text-muted-foreground capitalize">{c.source_type}</p>
                  
                  {/* Vision result */}
                  <div className="pt-0.5">
                    {getVisionDisplay(c)}
                  </div>

                  {/* Analyze button */}
                  <button
                    onClick={() => analyzeCapture(c.id, c.image_url)}
                    disabled={isProcessing}
                    className="w-full mt-1 flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg text-[10px] font-bold bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-all"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-3 h-3 animate-spin" />
                        解析中...
                      </>
                    ) : (
                      <>
                        <ScanSearch className="w-3 h-3" />
                        {getButtonLabel(c)}
                      </>
                    )}
                  </button>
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

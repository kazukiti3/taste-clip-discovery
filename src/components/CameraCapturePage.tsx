import { useState, useEffect, useCallback } from "react";
import { useCameraDevices, useCameraCaptures, type CameraDevice } from "@/hooks/useCameraDevices";
import { useCameraCapture } from "@/hooks/useCameraCapture";
import { uploadCameraCapture } from "@/lib/cameraUpload";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import {
  Camera, CameraOff, Smartphone, Tablet, MapPin, Clock, Image,
  Loader2, CheckCircle, RefreshCw, ChevronLeft, Circle, AlertTriangle,
} from "lucide-react";

interface Props {
  shopId: string;
  shopName: string;
  onBack?: () => void;
}

const STORAGE_KEY = "tasteclip_selected_device";

const deviceTypeIcons: Record<string, typeof Smartphone> = {
  iphone: Smartphone,
  android: Smartphone,
  ipad: Tablet,
  tablet: Tablet,
};

const CameraCapturePage = ({ shopId, shopName, onBack }: Props) => {
  const { toast } = useToast();
  const { devices, isLoading: devicesLoading } = useCameraDevices(shopId);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);
  const selectedDevice = devices.find((d) => d.id === selectedDeviceId) || null;

  const { captures, insertCapture, refetch: refetchCaptures } = useCameraCaptures(shopId, selectedDeviceId);
  const { videoRef, cameraStatus, errorMessage, startCamera, stopCamera, captureFrame } = useCameraCapture();

  const [uploadStatus, setUploadStatus] = useState<"idle" | "uploading" | "success" | "failed">("idle");
  const [lastThumbUrl, setLastThumbUrl] = useState<string | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);

  // Auto-select single active device or restore from localStorage
  useEffect(() => {
    if (!devices.length) return;
    const activeDevices = devices.filter((d) => d.is_active);
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const match = activeDevices.find((d) => d.id === stored);
      if (match) {
        setSelectedDeviceId(match.id);
        return;
      }
    }
    if (activeDevices.length === 1) {
      setSelectedDeviceId(activeDevices[0].id);
      localStorage.setItem(STORAGE_KEY, activeDevices[0].id);
    }
  }, [devices]);

  const handleSelectDevice = (device: CameraDevice) => {
    // Stop camera when switching devices
    if (cameraStatus === "on") stopCamera();
    setSelectedDeviceId(device.id);
    localStorage.setItem(STORAGE_KEY, device.id);
    setUploadStatus("idle");
    setLastThumbUrl(null);
    setLastError(null);
  };

  const handleCapture = useCallback(async () => {
    if (!selectedDevice) return;
    const blob = captureFrame();
    if (!blob) {
      setLastError("Failed to capture frame");
      return;
    }
    setUploadStatus("uploading");
    setLastError(null);

    const result = await uploadCameraCapture(blob, shopId, selectedDevice.id, selectedDevice.device_name);
    if (result.error) {
      setUploadStatus("failed");
      setLastError(result.error);
      return;
    }

    try {
      await insertCapture.mutateAsync({
        shop_id: shopId,
        device_id: selectedDevice.id,
        file_path: result.filePath,
        image_url: result.imageUrl,
        captured_at: new Date().toISOString(),
        source_type: "manual_test",
        status: "uploaded",
      });
      setUploadStatus("success");
      setLastThumbUrl(result.imageUrl);
      toast({ title: "Photo uploaded successfully" });
    } catch (err: any) {
      setUploadStatus("failed");
      setLastError(err.message);
    }
  }, [selectedDevice, captureFrame, shopId, insertCapture, toast]);

  const activeDevices = devices.filter((d) => d.is_active);

  // Device count per device for display
  const captureCountByDevice = captures.reduce<Record<string, number>>((acc, c) => {
    acc[c.device_id] = (acc[c.device_id] || 0) + 1;
    return acc;
  }, {});

  if (devicesLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  // ========== DEVICE SELECTOR ==========
  if (!selectedDeviceId) {
    return (
      <div className="space-y-4">
        {onBack && (
          <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ChevronLeft className="w-4 h-4" /> Back
          </button>
        )}

        <div className="bg-card rounded-xl border border-border p-4">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-primary" />
            <div>
              <h2 className="text-sm font-black text-foreground">Select Camera</h2>
              <p className="text-xs text-muted-foreground">{shopName}</p>
            </div>
          </div>
        </div>

        {activeDevices.length === 0 ? (
          <div className="bg-card rounded-xl border border-dashed border-border p-8 text-center">
            <Smartphone className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm font-bold text-muted-foreground">No active camera devices</p>
            <p className="text-xs text-muted-foreground mt-1">Add a device in the Devices tab first</p>
          </div>
        ) : (
          <div className="space-y-2">
            {activeDevices.map((d) => {
              const Icon = deviceTypeIcons[d.device_type || ""] || Smartphone;
              return (
                <button
                  key={d.id}
                  onClick={() => handleSelectDevice(d)}
                  className="w-full bg-card rounded-xl border-2 border-border p-5 flex items-center gap-4 hover:border-primary/50 hover:shadow-md transition-all active:scale-[0.98]"
                >
                  <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Icon className="w-7 h-7 text-primary" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-base font-black text-foreground">{d.device_name}</p>
                    <div className="flex items-center gap-3 mt-1">
                      {d.device_type && (
                        <span className="text-xs text-muted-foreground capitalize">{d.device_type}</span>
                      )}
                      {d.location_note && (
                        <span className="text-xs text-muted-foreground flex items-center gap-0.5">
                          <MapPin className="w-3 h-3" /> {d.location_note}
                        </span>
                      )}
                    </div>
                    {d.last_seen_at && (
                      <p className="text-[10px] text-muted-foreground mt-1 flex items-center gap-0.5">
                        <Clock className="w-2.5 h-2.5" /> Last: {new Date(d.last_seen_at).toLocaleString("ja-JP")}
                      </p>
                    )}
                  </div>
                  <ChevronLeft className="w-5 h-5 text-muted-foreground rotate-180" />
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // ========== CAPTURE UI ==========
  return (
    <div className="space-y-4">
      {/* Device header */}
      <div className="bg-card rounded-xl border border-border p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                if (cameraStatus === "on") stopCamera();
                setSelectedDeviceId(null);
              }}
              className="p-2 -ml-2 rounded-lg hover:bg-muted transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-muted-foreground" />
            </button>
            <div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Current Camera</p>
              <p className="text-sm font-black text-foreground">{selectedDevice?.device_name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {selectedDevice?.device_type && (
              <span className="px-2 py-1 rounded-lg bg-muted text-[10px] font-bold text-muted-foreground capitalize">
                {selectedDevice.device_type}
              </span>
            )}
            {selectedDevice?.location_note && (
              <span className="px-2 py-1 rounded-lg bg-muted text-[10px] font-bold text-muted-foreground flex items-center gap-0.5">
                <MapPin className="w-2.5 h-2.5" /> {selectedDevice.location_note}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Camera preview */}
      <div className="bg-black rounded-xl overflow-hidden relative" style={{ minHeight: 240 }}>
        <video
          ref={videoRef}
          className="w-full h-auto"
          playsInline
          muted
          autoPlay
          style={{ display: cameraStatus === "on" ? "block" : "none" }}
        />
        {cameraStatus !== "on" && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center space-y-3">
              <CameraOff className="w-12 h-12 text-muted-foreground mx-auto" />
              <p className="text-sm text-muted-foreground">
                {cameraStatus === "denied" ? "Camera permission denied" : cameraStatus === "error" ? "Camera error" : "Camera off"}
              </p>
              {errorMessage && <p className="text-xs text-red-400 max-w-[250px]">{errorMessage}</p>}
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="grid grid-cols-2 gap-2">
        {cameraStatus !== "on" ? (
          <Button
            onClick={startCamera}
            disabled={cameraStatus === "starting"}
            className="h-16 text-base font-bold gap-2 col-span-2"
          >
            {cameraStatus === "starting" ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Camera className="w-6 h-6" />
            )}
            Start Camera
          </Button>
        ) : (
          <>
            <Button
              variant="destructive"
              onClick={() => stopCamera()}
              className="h-16 text-base font-bold gap-2"
            >
              <CameraOff className="w-5 h-5" /> Stop
            </Button>
            <Button
              onClick={handleCapture}
              disabled={uploadStatus === "uploading"}
              className="h-16 text-base font-bold gap-2 bg-blue-600 hover:bg-blue-700 text-white"
            >
              {uploadStatus === "uploading" ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Circle className="w-5 h-5" />
              )}
              Take Photo
            </Button>
          </>
        )}
      </div>

      {/* Test upload button when camera is off */}
      {cameraStatus !== "on" && (
        <div className="bg-card rounded-xl border border-dashed border-border p-4 text-center">
          <label className="cursor-pointer">
            <input
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file || !selectedDevice) return;
                setUploadStatus("uploading");
                setLastError(null);
                const result = await uploadCameraCapture(
                  file, shopId, selectedDevice.id, selectedDevice.device_name
                );
                if (result.error) {
                  setUploadStatus("failed");
                  setLastError(result.error);
                  return;
                }
                try {
                  await insertCapture.mutateAsync({
                    shop_id: shopId,
                    device_id: selectedDevice.id,
                    file_path: result.filePath,
                    image_url: result.imageUrl,
                    captured_at: new Date().toISOString(),
                    source_type: "manual_test",
                    status: "uploaded",
                  });
                  setUploadStatus("success");
                  setLastThumbUrl(result.imageUrl);
                  toast({ title: "Test upload successful" });
                } catch (err: any) {
                  setUploadStatus("failed");
                  setLastError(err.message);
                }
                e.target.value = "";
              }}
            />
            <div className="flex flex-col items-center gap-2">
              <Image className="w-8 h-8 text-muted-foreground" />
              <span className="text-sm font-bold text-muted-foreground">Test Upload (Pick from gallery)</span>
            </div>
          </label>
        </div>
      )}

      {/* Upload status */}
      {uploadStatus === "success" && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-3 flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-green-500" />
          <p className="text-xs font-bold text-green-700">Upload successful</p>
        </div>
      )}
      {lastError && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5" />
          <p className="text-xs text-red-700">{lastError}</p>
        </div>
      )}

      {/* Last captured image */}
      {lastThumbUrl && (
        <div className="bg-card rounded-xl border border-border p-3">
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2">Latest Capture</p>
          <img src={lastThumbUrl} alt="Last capture" className="w-full rounded-lg" />
        </div>
      )}

      {/* Recent uploads for this device */}
      <div className="bg-card rounded-xl border border-border p-3">
        <div className="flex items-center justify-between mb-3">
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
            Recent Uploads ({captures.length})
          </p>
          <button onClick={() => refetchCaptures()} className="p-1.5 rounded-lg hover:bg-muted">
            <RefreshCw className="w-3.5 h-3.5 text-muted-foreground" />
          </button>
        </div>
        {captures.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-4">No captures yet for this device</p>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {captures.slice(0, 9).map((c) => (
              <div key={c.id} className="relative rounded-lg overflow-hidden bg-muted aspect-video">
                <img src={c.image_url} alt="" className="w-full h-full object-cover" />
                <div className="absolute bottom-0 inset-x-0 bg-black/60 px-1.5 py-0.5">
                  <p className="text-[8px] text-white truncate">
                    {new Date(c.captured_at).toLocaleString("ja-JP", { hour: "2-digit", minute: "2-digit", month: "short", day: "numeric" })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Device info */}
      {selectedDevice?.last_seen_at && (
        <div className="bg-muted/50 rounded-xl p-3">
          <p className="text-[10px] text-muted-foreground">
            <Clock className="w-3 h-3 inline mr-1" />
            Last seen: {new Date(selectedDevice.last_seen_at).toLocaleString("ja-JP")}
          </p>
        </div>
      )}
    </div>
  );
};

export default CameraCapturePage;

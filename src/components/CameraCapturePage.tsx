import { useState, useEffect, useCallback } from "react";
import { useCameraCaptures } from "@/hooks/useCameraDevices";
import { useCameraCapture } from "@/hooks/useCameraCapture";
import { useDeviceIdentity } from "@/hooks/useDeviceIdentity";
import { useRemoteDeviceConfig } from "@/hooks/useRemoteDeviceConfig";
import { useAutoCapture } from "@/hooks/useAutoCapture";
import { useWakeLock } from "@/hooks/useWakeLock";
import { uploadCameraCapture } from "@/lib/cameraUpload";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import {
  Camera, CameraOff, Smartphone, Tablet, MapPin, Clock, Image,
  Loader2, CheckCircle, RefreshCw, ChevronLeft, Circle, AlertTriangle, Link2,
  Play, Square, Radio,
} from "lucide-react";

interface Props {
  shopId: string;
  shopName: string;
  onBack?: () => void;
}

const deviceTypeIcons: Record<string, typeof Smartphone> = {
  iphone: Smartphone,
  android: Smartphone,
  ipad: Tablet,
  tablet: Tablet,
};

const CameraCapturePage = ({ shopId, shopName, onBack }: Props) => {
  const { toast } = useToast();
  const {
    status: identityStatus,
    matchedDevice,
    availableDevices,
    errorMessage: identityError,
    registerDevice,
    captureMediaDeviceInfo,
  } = useDeviceIdentity(shopId);

  const { captures, insertCapture, refetch: refetchCaptures } = useCameraCaptures(shopId, matchedDevice?.id || null);
  const { videoRef, cameraStatus, errorMessage, startCamera, stopCamera, captureFrame } = useCameraCapture();
  const { wakeLockStatus, requestWakeLock, releaseWakeLock } = useWakeLock();

  // Remote config polling
  const { config: remoteConfig, lastSyncAt, syncError, syncNow } = useRemoteDeviceConfig({
    deviceId: matchedDevice?.id || null,
    enabled: identityStatus === "recognized",
  });

  const [uploadStatus, setUploadStatus] = useState<"idle" | "uploading" | "success" | "failed">("idle");
  const [lastThumbUrl, setLastThumbUrl] = useState<string | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);
  const [registering, setRegistering] = useState(false);

  // When camera starts, capture media device info
  useEffect(() => {
    if (cameraStatus === "on" && matchedDevice) {
      captureMediaDeviceInfo(matchedDevice.id);
    }
  }, [cameraStatus, matchedDevice, captureMediaDeviceInfo]);

  const handleCapture = useCallback(async () => {
    if (!matchedDevice) return;
    const blob = captureFrame();
    if (!blob) {
      setLastError("Failed to capture frame");
      return;
    }
    setUploadStatus("uploading");
    setLastError(null);

    const result = await uploadCameraCapture(blob, shopId, matchedDevice.id, matchedDevice.device_name);
    if (result.error) {
      setUploadStatus("failed");
      setLastError(result.error);
      return;
    }

    try {
      await insertCapture.mutateAsync({
        shop_id: shopId,
        device_id: matchedDevice.id,
        file_path: result.filePath,
        image_url: result.imageUrl,
        captured_at: new Date().toISOString(),
        source_type: "auto",
        status: "uploaded",
      });
      setUploadStatus("success");
      setLastThumbUrl(result.imageUrl);
    } catch (err: any) {
      setUploadStatus("failed");
      setLastError(err.message);
    }
  }, [matchedDevice, captureFrame, shopId, insertCapture]);

  // Auto-capture with remote config
  const { isAutoActive, nextCaptureTime, startAuto, stopAuto, currentIntervalMs } = useAutoCapture({
    onCapture: handleCapture,
    isCameraOn: cameraStatus === "on",
    intervalSec: remoteConfig.captureIntervalSec,
    remoteActive: remoteConfig.isActive,
  });

  // Wake lock management
  useEffect(() => {
    if (isAutoActive) {
      requestWakeLock();
    } else {
      releaseWakeLock();
    }
  }, [isAutoActive, requestWakeLock, releaseWakeLock]);

  const handleManualCapture = useCallback(async () => {
    if (!matchedDevice) return;
    const blob = captureFrame();
    if (!blob) {
      setLastError("Failed to capture frame");
      return;
    }
    setUploadStatus("uploading");
    setLastError(null);

    const result = await uploadCameraCapture(blob, shopId, matchedDevice.id, matchedDevice.device_name);
    if (result.error) {
      setUploadStatus("failed");
      setLastError(result.error);
      return;
    }

    try {
      await insertCapture.mutateAsync({
        shop_id: shopId,
        device_id: matchedDevice.id,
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
  }, [matchedDevice, captureFrame, shopId, insertCapture, toast]);

  const handleFileUpload = async (file: File) => {
    if (!matchedDevice) return;
    setUploadStatus("uploading");
    setLastError(null);
    const result = await uploadCameraCapture(file, shopId, matchedDevice.id, matchedDevice.device_name);
    if (result.error) {
      setUploadStatus("failed");
      setLastError(result.error);
      return;
    }
    try {
      await insertCapture.mutateAsync({
        shop_id: shopId,
        device_id: matchedDevice.id,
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
  };

  const handleRegister = async (deviceId: string) => {
    setRegistering(true);
    const ok = await registerDevice(deviceId);
    if (ok) {
      toast({ title: "Device registered", description: "This browser is now linked to the selected camera." });
    }
    setRegistering(false);
  };

  // ========== LOADING ==========
  if (identityStatus === "loading") {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
        <span className="ml-2 text-sm text-muted-foreground">Detecting device...</span>
      </div>
    );
  }

  // ========== ERROR ==========
  if (identityStatus === "error") {
    return (
      <div className="space-y-4">
        {onBack && (
          <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ChevronLeft className="w-4 h-4" /> Back
          </button>
        )}
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <AlertTriangle className="w-10 h-10 text-red-400 mx-auto mb-3" />
          <p className="text-sm font-bold text-red-700">{identityError || "Unable to detect camera device"}</p>
          <p className="text-xs text-red-500 mt-2">Please add devices in the Devices tab first.</p>
        </div>
      </div>
    );
  }

  // ========== REGISTRATION SCREEN ==========
  if (identityStatus === "needs_registration") {
    return (
      <div className="space-y-4">
        {onBack && (
          <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ChevronLeft className="w-4 h-4" /> Back
          </button>
        )}

        <div className="bg-card rounded-xl border border-border p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <Link2 className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h2 className="text-base font-black text-foreground">Register This Device</h2>
              <p className="text-xs text-muted-foreground">{shopName} — one-time setup</p>
            </div>
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            Select which camera this physical device represents. After registration, this browser will be automatically recognized.
          </p>

          <div className="space-y-2">
            {availableDevices.map((d) => {
              const Icon = deviceTypeIcons[d.device_type || ""] || Smartphone;
              const alreadyBound = !!(d as any).installation_id;
              return (
                <button
                  key={d.id}
                  onClick={() => !alreadyBound && handleRegister(d.id)}
                  disabled={registering || alreadyBound}
                  className={`w-full rounded-xl border-2 p-4 flex items-center gap-4 transition-all ${
                    alreadyBound
                      ? "border-border/50 opacity-50 cursor-not-allowed"
                      : "border-border hover:border-primary/50 hover:shadow-md active:scale-[0.98]"
                  }`}
                >
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-sm font-black text-foreground">{d.device_name}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      {d.device_type && <span className="text-xs text-muted-foreground capitalize">{d.device_type}</span>}
                      {d.location_note && (
                        <span className="text-xs text-muted-foreground flex items-center gap-0.5">
                          <MapPin className="w-3 h-3" /> {d.location_note}
                        </span>
                      )}
                    </div>
                    {alreadyBound && (
                      <p className="text-[10px] text-yellow-600 mt-1">Already registered to another device</p>
                    )}
                  </div>
                  {registering ? (
                    <Loader2 className="w-5 h-5 animate-spin text-primary" />
                  ) : (
                    <ChevronLeft className="w-5 h-5 text-muted-foreground rotate-180" />
                  )}
                </button>
              );
            })}
          </div>

          {identityError && (
            <div className="mt-3 bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-xs text-red-700">{identityError}</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ========== CAPTURE UI (auto-recognized) ==========
  const device = matchedDevice!;

  return (
    <div className="space-y-4">
      {/* Device header — auto-recognized */}
      <div className="bg-card rounded-xl border border-border p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {onBack && (
              <button
                onClick={() => {
                  if (cameraStatus === "on") stopCamera();
                  if (isAutoActive) stopAuto();
                  onBack();
                }}
                className="p-2 -ml-2 rounded-lg hover:bg-muted transition-colors"
              >
                <ChevronLeft className="w-5 h-5 text-muted-foreground" />
              </button>
            )}
            <div>
              <p className="text-[10px] font-bold text-green-600 uppercase tracking-wider flex items-center gap-1">
                <CheckCircle className="w-3 h-3" /> Auto-Recognized
              </p>
              <p className="text-sm font-black text-foreground">{device.device_name}</p>
              <p className="text-[10px] text-muted-foreground">{shopName}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {device.device_type && (
              <span className="px-2 py-1 rounded-lg bg-muted text-[10px] font-bold text-muted-foreground capitalize">
                {device.device_type}
              </span>
            )}
            {device.location_note && (
              <span className="px-2 py-1 rounded-lg bg-muted text-[10px] font-bold text-muted-foreground flex items-center gap-0.5">
                <MapPin className="w-2.5 h-2.5" /> {device.location_note}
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
              onClick={() => {
                if (isAutoActive) stopAuto();
                stopCamera();
              }}
              className="h-16 text-base font-bold gap-2"
            >
              <CameraOff className="w-5 h-5" /> Stop
            </Button>
            <Button
              onClick={handleManualCapture}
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

      {/* Auto capture controls */}
      {cameraStatus === "on" && (
        <div className="grid grid-cols-2 gap-2">
          {!isAutoActive ? (
            <Button
              onClick={startAuto}
              disabled={!remoteConfig.isActive}
              className="h-14 text-base font-bold gap-2 bg-green-600 hover:bg-green-700 text-white col-span-2"
            >
              <Play className="w-5 h-5" /> Auto Capture Start
            </Button>
          ) : (
            <Button variant="destructive" onClick={stopAuto} className="h-14 text-base font-bold gap-2 col-span-2">
              <Square className="w-5 h-5" /> Auto Capture Stop
            </Button>
          )}
          {!remoteConfig.isActive && !isAutoActive && (
            <p className="col-span-2 text-center text-xs text-yellow-600 font-bold">
              ⚠ Device is remotely deactivated (is_active=false)
            </p>
          )}
        </div>
      )}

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
                if (!file) return;
                await handleFileUpload(file);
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

      {/* ===== Remote Config Debug Panel ===== */}
      <div className="bg-card rounded-xl border border-border p-3 space-y-1.5">
        <div className="flex items-center justify-between mb-1">
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
            <Radio className="w-3 h-3" /> Remote Config
          </p>
          <Button variant="ghost" size="sm" onClick={syncNow} className="h-6 px-2 text-[10px] gap-1">
            <RefreshCw className="w-3 h-3" /> Sync Now
          </Button>
        </div>
        <StatusRow label="Device" value={device.device_name} color="text-foreground" />
        <StatusRow
          label="Remote Active"
          value={remoteConfig.isActive ? "ON" : "OFF"}
          color={remoteConfig.isActive ? "text-green-600" : "text-red-500"}
        />
        <StatusRow
          label="Capture Interval"
          value={`${remoteConfig.captureIntervalSec}s`}
          color="text-foreground"
        />
        <StatusRow
          label="Timer"
          value={isAutoActive ? `Running (${Math.round(currentIntervalMs / 1000)}s)` : "Stopped"}
          color={isAutoActive ? "text-green-600" : "text-muted-foreground"}
        />
        <StatusRow
          label="Wake Lock"
          value={wakeLockStatus === "on" ? "ON" : wakeLockStatus === "unsupported" ? "N/A" : "OFF"}
          color={wakeLockStatus === "on" ? "text-green-600" : "text-muted-foreground"}
        />
        <StatusRow
          label="Last Sync"
          value={lastSyncAt ? lastSyncAt.toLocaleTimeString("ja-JP") : "—"}
          color="text-foreground"
        />
        {nextCaptureTime && (
          <StatusRow
            label="Next Capture"
            value={nextCaptureTime.toLocaleTimeString("ja-JP")}
            color="text-foreground"
          />
        )}
        {syncError && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-2 mt-1">
            <p className="text-[10px] text-yellow-700">Sync error: {syncError}</p>
          </div>
        )}
      </div>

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
      {device.last_seen_at && (
        <div className="bg-muted/50 rounded-xl p-3">
          <p className="text-[10px] text-muted-foreground">
            <Clock className="w-3 h-3 inline mr-1" />
            Last seen: {new Date(device.last_seen_at).toLocaleString("ja-JP")}
          </p>
        </div>
      )}
    </div>
  );
};

const StatusRow = ({ label, value, color }: { label: string; value: string; color: string }) => (
  <div className="flex items-center justify-between py-1.5 px-3 bg-muted/50 rounded-lg">
    <span className="text-xs font-bold text-muted-foreground">{label}</span>
    <span className={`text-xs font-black ${color}`}>{value}</span>
  </div>
);

export default CameraCapturePage;

import { useState, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useCameraCapture } from "@/hooks/useCameraCapture";
import { useAutoCapture } from "@/hooks/useAutoCapture";
import { useWakeLock } from "@/hooks/useWakeLock";
import { uploadCapture } from "@/lib/captureUpload";
import {
  Camera, CameraOff, Circle, Play, Square, RefreshCw, CheckCircle, XCircle, AlertTriangle, Loader2,
} from "lucide-react";

type UploadStatus = "idle" | "uploading" | "success" | "failed";

interface AutoCapturePanelProps {
  storeId: string;
  storeName: string;
}

const AutoCapturePanel = ({ storeId, storeName }: AutoCapturePanelProps) => {
  const { videoRef, cameraStatus, errorMessage, startCamera, stopCamera, captureFrame } = useCameraCapture();
  const { wakeLockStatus, requestWakeLock, releaseWakeLock } = useWakeLock();
  const [uploadStatus, setUploadStatus] = useState<UploadStatus>("idle");
  const [lastCapturedAt, setLastCapturedAt] = useState<string | null>(null);
  const [lastThumbUrl, setLastThumbUrl] = useState<string | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);

  const doCapture = useCallback(async () => {
    const blob = captureFrame();
    if (!blob) {
      setLastError("フレームの取得に失敗しました");
      return;
    }
    setUploadStatus("uploading");
    setLastError(null);
    const result = await uploadCapture(blob, storeId);
    if (result.error) {
      setUploadStatus("failed");
      setLastError(result.error);
    } else {
      setUploadStatus("success");
      setLastCapturedAt(new Date().toLocaleString("ja-JP"));
      setLastThumbUrl(result.publicUrl);
    }
  }, [captureFrame, storeId]);

  const { isAutoActive, nextCaptureTime, startAuto, stopAuto } = useAutoCapture({
    onCapture: doCapture,
    isCameraOn: cameraStatus === "on",
  });
  const currentIntervalMs = 600 * 1000;

  // Request wake lock when auto capture starts
  useEffect(() => {
    if (isAutoActive) {
      requestWakeLock();
    } else {
      releaseWakeLock();
    }
  }, [isAutoActive, requestWakeLock, releaseWakeLock]);

  const handleStartCamera = async () => {
    await startCamera();
  };

  const handleStopCamera = () => {
    if (isAutoActive) stopAuto();
    stopCamera();
  };

  const statusIndicator = (label: string, value: string, color: string) => (
    <div className="flex items-center justify-between py-1.5 px-3 bg-muted/50 rounded-lg">
      <span className="text-xs font-bold text-muted-foreground">{label}</span>
      <span className={`text-xs font-black ${color}`}>{value}</span>
    </div>
  );

  const cameraColor = cameraStatus === "on" ? "text-green-600" : cameraStatus === "denied" || cameraStatus === "error" ? "text-red-500" : "text-muted-foreground";
  const uploadColor = uploadStatus === "success" ? "text-green-600" : uploadStatus === "failed" ? "text-red-500" : uploadStatus === "uploading" ? "text-yellow-600" : "text-muted-foreground";

  return (
    <div className="space-y-4">
      {/* Store info */}
      <div className="bg-card rounded-xl border border-border p-4">
        <div className="flex items-center gap-2">
          <Camera className="w-5 h-5 text-primary" />
          <div>
            <h2 className="text-sm font-black text-foreground">Auto Capture</h2>
            <p className="text-xs text-muted-foreground">{storeName} ({storeId})</p>
          </div>
        </div>
      </div>

      {/* Camera preview */}
      <div className="bg-black rounded-xl overflow-hidden relative" style={{ minHeight: 220 }}>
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
            <div className="text-center space-y-2">
              <CameraOff className="w-10 h-10 text-muted-foreground mx-auto" />
              <p className="text-sm text-muted-foreground">
                {cameraStatus === "denied" ? "カメラ許可が必要です" : cameraStatus === "error" ? "カメラエラー" : "カメラ停止中"}
              </p>
              {(cameraStatus === "denied" || cameraStatus === "error") && (
                <Button variant="outline" size="sm" onClick={handleStartCamera} className="gap-1.5">
                  <RefreshCw className="w-3.5 h-3.5" /> 再試行
                </Button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="grid grid-cols-2 gap-2">
        {cameraStatus !== "on" ? (
          <Button onClick={handleStartCamera} disabled={cameraStatus === "starting"} className="h-14 text-base font-bold gap-2 col-span-2">
            {cameraStatus === "starting" ? <Loader2 className="w-5 h-5 animate-spin" /> : <Camera className="w-5 h-5" />}
            カメラ開始
          </Button>
        ) : (
          <>
            <Button variant="destructive" onClick={handleStopCamera} className="h-14 text-base font-bold gap-2">
              <CameraOff className="w-5 h-5" /> カメラ停止
            </Button>
            <Button onClick={doCapture} disabled={uploadStatus === "uploading"} className="h-14 text-base font-bold gap-2 bg-blue-600 hover:bg-blue-700 text-white">
              {uploadStatus === "uploading" ? <Loader2 className="w-5 h-5 animate-spin" /> : <Circle className="w-5 h-5" />}
              撮影
            </Button>
          </>
        )}
      </div>

      {cameraStatus === "on" && (
        <div className="grid grid-cols-2 gap-2">
          {!isAutoActive ? (
            <Button onClick={startAuto} className="h-14 text-base font-bold gap-2 bg-green-600 hover:bg-green-700 text-white col-span-2">
              <Play className="w-5 h-5" /> 自動撮影 開始
            </Button>
          ) : (
            <Button variant="destructive" onClick={stopAuto} className="h-14 text-base font-bold gap-2 col-span-2">
              <Square className="w-5 h-5" /> 自動撮影 停止
            </Button>
          )}
        </div>
      )}

      {/* Status */}
      <div className="bg-card rounded-xl border border-border p-3 space-y-1.5">
        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2">ステータス</p>
        {statusIndicator("カメラ", cameraStatus === "on" ? "ON" : cameraStatus === "denied" ? "許可なし" : cameraStatus === "error" ? "エラー" : cameraStatus === "starting" ? "起動中..." : "OFF", cameraColor)}
        {statusIndicator("自動撮影", isAutoActive ? "ON (10分間隔)" : "OFF", isAutoActive ? "text-green-600" : "text-muted-foreground")}
        {statusIndicator("Wake Lock", wakeLockStatus === "on" ? "ON" : wakeLockStatus === "unsupported" ? "非対応" : "OFF", wakeLockStatus === "on" ? "text-green-600" : "text-muted-foreground")}
        {statusIndicator("アップロード",
          uploadStatus === "idle" ? "待機中" : uploadStatus === "uploading" ? "送信中..." : uploadStatus === "success" ? "成功" : "失敗",
          uploadColor
        )}
        {lastCapturedAt && statusIndicator("最終撮影", lastCapturedAt, "text-foreground")}
        {nextCaptureTime && statusIndicator("次回撮影", nextCaptureTime.toLocaleTimeString("ja-JP"), "text-foreground")}
      </div>

      {/* Last error */}
      {lastError && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
          <p className="text-xs text-red-700">{lastError}</p>
        </div>
      )}

      {/* Last thumbnail */}
      {lastThumbUrl && (
        <div className="bg-card rounded-xl border border-border p-3">
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2">最後の撮影画像</p>
          <img src={lastThumbUrl} alt="Last capture" className="w-full rounded-lg" />
        </div>
      )}

      {/* Developer TODO */}
      <div className="bg-muted/30 rounded-xl border border-dashed border-border p-3">
        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1">TODO (将来フェーズ)</p>
        <ul className="text-[10px] text-muted-foreground space-y-0.5 list-disc list-inside">
          <li>Vision API トリガー追加</li>
          <li>座席状況レビューUI</li>
          <li>失敗アップロードのリトライキュー</li>
          <li>キオスクモード最適化</li>
          <li>店舗あたり複数カメラデバイス対応</li>
        </ul>
      </div>
    </div>
  );
};

export default AutoCapturePanel;

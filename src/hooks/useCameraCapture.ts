import { useState, useRef, useCallback, useEffect } from "react";

export type CameraStatus = "off" | "on" | "denied" | "error" | "starting";

export const useCameraCapture = () => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraStatus, setCameraStatus] = useState<CameraStatus>("off");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraStatus("off");
  }, []);

  const startCamera = useCallback(async () => {
    setCameraStatus("starting");
    setErrorMessage(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraStatus("on");
    } catch (err: any) {
      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        setCameraStatus("denied");
        setErrorMessage("カメラの使用が許可されていません。ブラウザ設定を確認してください。");
      } else {
        setCameraStatus("error");
        setErrorMessage(err.message || "カメラの起動に失敗しました");
      }
    }
  }, []);

  const captureFrame = useCallback((): Blob | null => {
    const video = videoRef.current;
    if (!video || cameraStatus !== "on") return null;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    let blob: Blob | null = null;
    canvas.toBlob((b) => { blob = b; }, "image/jpeg", 0.85);
    // toBlob is async in some browsers; use synchronous fallback
    if (!blob) {
      const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
      const byteString = atob(dataUrl.split(",")[1]);
      const ab = new ArrayBuffer(byteString.length);
      const ia = new Uint8Array(ab);
      for (let i = 0; i < byteString.length; i++) ia[i] = byteString.charCodeAt(i);
      blob = new Blob([ab], { type: "image/jpeg" });
    }
    return blob;
  }, [cameraStatus]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  return { videoRef, cameraStatus, errorMessage, startCamera, stopCamera, captureFrame };
};

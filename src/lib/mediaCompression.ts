/**
 * Browser-side media compression utilities.
 * - Images: Canvas-based resize + JPEG/WebP re-encode
 * - Videos: best-effort via MediaRecorder re-encode (limited browser support)
 */

export interface CompressionResult {
  blob: Blob;
  originalSize: number;
  compressedSize: number;
  /** 0-1 ratio (smaller = better compression) */
  ratio: number;
  mimeType: string;
}

export interface CompressionProgress {
  stage: "loading" | "compressing" | "encoding" | "done" | "error";
  message: string;
}

// ─── Image compression ───

// Target: keep most photos in the 300-800 KB range so they upload fast
// and Supabase image transforms produce small thumbnails quickly.
const MAX_IMAGE_DIMENSION = 1600;
const IMAGE_QUALITY = 0.75;

export const compressImage = (
  file: File,
  onProgress?: (p: CompressionProgress) => void,
  opts?: { maxDimension?: number; quality?: number }
): Promise<CompressionResult> => {
  const maxDim = opts?.maxDimension ?? MAX_IMAGE_DIMENSION;
  const quality = opts?.quality ?? IMAGE_QUALITY;

  return new Promise((resolve, reject) => {
    onProgress?.({ stage: "loading", message: "画像を読み込み中..." });

    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);
      onProgress?.({ stage: "compressing", message: "リサイズ・圧縮中..." });

      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const scale = maxDim / Math.max(width, height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Canvas context unavailable"));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);

      onProgress?.({ stage: "encoding", message: "エンコード中..." });

      // Prefer WebP, fallback to JPEG
      const mimeType = "image/webp";
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            // Fallback to JPEG
            canvas.toBlob(
              (jpegBlob) => {
                if (!jpegBlob) {
                  reject(new Error("画像の圧縮に失敗しました"));
                  return;
                }
                onProgress?.({ stage: "done", message: "圧縮完了" });
                resolve({
                  blob: jpegBlob,
                  originalSize: file.size,
                  compressedSize: jpegBlob.size,
                  ratio: jpegBlob.size / file.size,
                  mimeType: "image/jpeg",
                });
              },
              "image/jpeg",
              quality
            );
            return;
          }
          onProgress?.({ stage: "done", message: "圧縮完了" });
          resolve({
            blob,
            originalSize: file.size,
            compressedSize: blob.size,
            ratio: blob.size / file.size,
            mimeType,
          });
        },
        mimeType,
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("画像の読み込みに失敗しました"));
    };

    img.src = url;
  });
};

// ─── Video compression ───
// Browser-based video re-encoding is limited. We use MediaRecorder to
// transcode at a lower bitrate. If unsupported, return original file.

const VIDEO_BITRATE = 1_500_000; // 1.5 Mbps

export const compressVideo = (
  file: File,
  onProgress?: (p: CompressionProgress) => void
): Promise<CompressionResult> => {
  return new Promise((resolve, reject) => {
    // Check MediaRecorder + canvas captureStream support
    if (
      typeof MediaRecorder === "undefined" ||
      !HTMLCanvasElement.prototype.captureStream
    ) {
      onProgress?.({ stage: "done", message: "動画圧縮非対応 - 元ファイルを使用" });
      resolve({
        blob: file,
        originalSize: file.size,
        compressedSize: file.size,
        ratio: 1,
        mimeType: file.type,
      });
      return;
    }

    onProgress?.({ stage: "loading", message: "動画を読み込み中..." });

    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    const url = URL.createObjectURL(file);

    video.onloadedmetadata = () => {
      // Skip compression for small videos (< 5 MB)
      if (file.size < 5 * 1024 * 1024) {
        URL.revokeObjectURL(url);
        onProgress?.({ stage: "done", message: "小さい動画のため圧縮スキップ" });
        resolve({
          blob: file,
          originalSize: file.size,
          compressedSize: file.size,
          ratio: 1,
          mimeType: file.type,
        });
        return;
      }

      onProgress?.({ stage: "compressing", message: "動画を再エンコード中..." });

      const canvas = document.createElement("canvas");
      // Scale down if larger than 720p
      let w = video.videoWidth;
      let h = video.videoHeight;
      const maxDim = 1280;
      if (w > maxDim || h > maxDim) {
        const scale = maxDim / Math.max(w, h);
        w = Math.round(w * scale);
        h = Math.round(h * scale);
      }
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d")!;

      const stream = canvas.captureStream(24);
      // Try to get audio track
      try {
        const audioCtx = new AudioContext();
        const source = audioCtx.createMediaElementSource(video);
        const dest = audioCtx.createMediaStreamDestination();
        source.connect(dest);
        dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
      } catch {
        // No audio track or unsupported - continue without audio
      }

      const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
        ? "video/webm;codecs=vp9"
        : MediaRecorder.isTypeSupported("video/webm")
        ? "video/webm"
        : "video/mp4";

      let recorder: MediaRecorder;
      try {
        recorder = new MediaRecorder(stream, {
          mimeType,
          videoBitsPerSecond: VIDEO_BITRATE,
        });
      } catch {
        URL.revokeObjectURL(url);
        onProgress?.({ stage: "done", message: "動画圧縮非対応 - 元ファイルを使用" });
        resolve({
          blob: file,
          originalSize: file.size,
          compressedSize: file.size,
          ratio: 1,
          mimeType: file.type,
        });
        return;
      }

      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        URL.revokeObjectURL(url);
        const blob = new Blob(chunks, { type: mimeType });
        onProgress?.({ stage: "done", message: "動画圧縮完了" });
        // If compressed is larger, use original
        if (blob.size >= file.size) {
          resolve({
            blob: file,
            originalSize: file.size,
            compressedSize: file.size,
            ratio: 1,
            mimeType: file.type,
          });
        } else {
          resolve({
            blob,
            originalSize: file.size,
            compressedSize: blob.size,
            ratio: blob.size / file.size,
            mimeType,
          });
        }
      };

      recorder.onerror = () => {
        URL.revokeObjectURL(url);
        // Fallback to original
        onProgress?.({ stage: "done", message: "動画圧縮失敗 - 元ファイルを使用" });
        resolve({
          blob: file,
          originalSize: file.size,
          compressedSize: file.size,
          ratio: 1,
          mimeType: file.type,
        });
      };

      recorder.start();

      const drawFrame = () => {
        if (video.paused || video.ended) {
          recorder.stop();
          return;
        }
        ctx.drawImage(video, 0, 0, w, h);
        requestAnimationFrame(drawFrame);
      };

      video.onended = () => recorder.stop();
      video.play().then(drawFrame).catch(() => {
        URL.revokeObjectURL(url);
        resolve({
          blob: file,
          originalSize: file.size,
          compressedSize: file.size,
          ratio: 1,
          mimeType: file.type,
        });
      });
    };

    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("動画の読み込みに失敗しました"));
    };

    video.src = url;
  });
};

// ─── Unified compress function ───

export const compressMedia = async (
  file: File,
  onProgress?: (p: CompressionProgress) => void
): Promise<CompressionResult> => {
  if (file.type.startsWith("image/")) {
    return compressImage(file, onProgress);
  }
  if (file.type.startsWith("video/")) {
    return compressVideo(file, onProgress);
  }
  // Unknown type - pass through
  return {
    blob: file,
    originalSize: file.size,
    compressedSize: file.size,
    ratio: 1,
    mimeType: file.type,
  };
};

// ─── Helpers ───

export const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

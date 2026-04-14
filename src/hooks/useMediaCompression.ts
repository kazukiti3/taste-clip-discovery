import { useState, useCallback } from "react";
import {
  compressMedia,
  type CompressionResult,
  type CompressionProgress,
} from "@/lib/mediaCompression";

interface UseMediaCompressionReturn {
  compressing: boolean;
  progress: CompressionProgress | null;
  result: CompressionResult | null;
  error: string | null;
  compress: (file: File) => Promise<CompressionResult>;
  reset: () => void;
}

export const useMediaCompression = (): UseMediaCompressionReturn => {
  const [compressing, setCompressing] = useState(false);
  const [progress, setProgress] = useState<CompressionProgress | null>(null);
  const [result, setResult] = useState<CompressionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const compress = useCallback(async (file: File): Promise<CompressionResult> => {
    setCompressing(true);
    setError(null);
    setResult(null);
    setProgress({ stage: "loading", message: "準備中..." });

    try {
      const r = await compressMedia(file, setProgress);
      setResult(r);
      return r;
    } catch (err: any) {
      const msg = err?.message || "圧縮に失敗しました";
      setError(msg);
      setProgress({ stage: "error", message: msg });
      throw err;
    } finally {
      setCompressing(false);
    }
  }, []);

  const reset = useCallback(() => {
    setCompressing(false);
    setProgress(null);
    setResult(null);
    setError(null);
  }, []);

  return { compressing, progress, result, error, compress, reset };
};

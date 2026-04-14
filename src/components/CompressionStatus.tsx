import { Loader2, CheckCircle, XCircle, ArrowDown } from "lucide-react";
import { formatFileSize, type CompressionProgress, type CompressionResult } from "@/lib/mediaCompression";

interface CompressionStatusProps {
  progress: CompressionProgress | null;
  result: CompressionResult | null;
  error: string | null;
  compressing: boolean;
}

const CompressionStatus = ({ progress, result, error, compressing }: CompressionStatusProps) => {
  if (!progress && !result && !error) return null;

  return (
    <div className="space-y-1">
      {/* Progress / Loading */}
      {compressing && progress && (
        <div className="flex items-center gap-2 text-xs text-primary">
          <Loader2 className="w-3.5 h-3.5 animate-spin flex-shrink-0" />
          <span>{progress.message}</span>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 text-xs text-destructive">
          <XCircle className="w-3.5 h-3.5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Result */}
      {!compressing && result && !error && (
        <div className="flex items-center gap-2 text-[10px] text-muted-foreground bg-muted/40 rounded-lg px-2.5 py-1.5">
          <CheckCircle className="w-3.5 h-3.5 text-green-600 flex-shrink-0" />
          <span>{formatFileSize(result.originalSize)}</span>
          <ArrowDown className="w-3 h-3 flex-shrink-0" />
          <span className="font-bold text-foreground">{formatFileSize(result.compressedSize)}</span>
          {result.ratio < 1 && (
            <span className="text-green-600 font-bold">
              ({Math.round((1 - result.ratio) * 100)}% 削減)
            </span>
          )}
          {result.ratio >= 1 && (
            <span className="text-muted-foreground">(変化なし)</span>
          )}
        </div>
      )}
    </div>
  );
};

export default CompressionStatus;

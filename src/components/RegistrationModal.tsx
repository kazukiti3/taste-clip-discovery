import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface RegistrationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: "creator" | "restaurant";
}

const FORM_URLS = {
  creator:
    "https://docs.google.com/forms/d/e/1FAIpQLSd4OYW9m4r7L-zaXYBqH8UhX_qpyaq5VictDFb83b-FmhjBuQ/viewform?embedded=true",
  restaurant:
    "https://docs.google.com/forms/d/e/1FAIpQLSeWgRnVOudHnTmxhWHtz8YY1JScIYPxDjyWPN7G-imyrkbGCQ/viewform?embedded=true",
};

const RegistrationModal = ({ open, onOpenChange, type }: RegistrationModalProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl w-[95vw] h-[80vh] flex flex-col p-0 gap-0 rounded-2xl shadow-2xl border-none overflow-hidden">
        <DialogHeader className="px-6 pt-6 pb-4 shrink-0">
          <DialogTitle className="text-center text-lg font-black text-primary">
            30秒で登録できます
          </DialogTitle>
          <p className="text-center text-sm text-muted-foreground font-medium">
            {type === "creator"
              ? "クリエイターとして参加しましょう 🎬"
              : "飲食店として参加しましょう 🍽️"}
          </p>
        </DialogHeader>
        <div className="flex-1 min-h-0 px-2 pb-2">
          <iframe
            src={FORM_URLS[type]}
            className="w-full h-full rounded-xl border-0"
            title={type === "creator" ? "クリエイター登録フォーム" : "レストラン登録フォーム"}
            allow="autoplay"
          >
            読み込み中…
          </iframe>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default RegistrationModal;

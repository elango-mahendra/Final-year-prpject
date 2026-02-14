import { motion } from "framer-motion";
import { X, Shield, AlertTriangle, Lightbulb, ImageOff } from "lucide-react";
import { FilterResult } from "@/utils/contentFilter";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface HarmfulContentModalProps {
  result: FilterResult;
  onClose: () => void;
  title?: string;
  subtitle?: string;
}

const HarmfulContentModal = ({
  result,
  onClose,
  title = "Comment Blocked",
  subtitle = "Your comment contains harmful language",
}: HarmfulContentModalProps) => {
  const isImageBlock = title.toLowerCase().includes("image");

  const highlightText = (text: string, words: string[]) => {
    let highlighted = text;
    words.forEach((w) => {
      const regex = new RegExp(`(\\b${w}\\b)`, "gi");
      highlighted = highlighted.replace(
        regex,
        `<mark class="bg-destructive/30 text-destructive px-1 rounded font-semibold">$1</mark>`
      );
    });
    return highlighted;
  };

  return (
    <Dialog open onOpenChange={() => onClose()}>
      <DialogContent className="max-w-md bg-popover border-border p-0 gap-0 overflow-hidden max-h-[85vh] overflow-y-auto">
        <DialogHeader className="p-0">
          <div className="iframe-titlebar">
            <div className="iframe-dot bg-destructive" />
            <div className="iframe-dot" style={{ background: "#eab308" }} />
            <div className="iframe-dot" style={{ background: "#22c55e" }} />
            <span className="text-xs text-muted-foreground ml-2 font-mono">
              {isImageBlock ? "image-safety://analysis" : "content-safety://analysis"}
            </span>
            <button onClick={onClose} className="ml-auto">
              <X className="w-4 h-4 text-muted-foreground hover:text-foreground" />
            </button>
          </div>
        </DialogHeader>

        <div className="p-5 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-destructive/20 flex items-center justify-center">
              {isImageBlock ? (
                <ImageOff className="w-5 h-5 text-destructive" />
              ) : (
                <Shield className="w-5 h-5 text-destructive" />
              )}
            </div>
            <div>
              <DialogTitle className="text-foreground text-base font-semibold">
                {title}
              </DialogTitle>
              <p className="text-xs text-muted-foreground">{subtitle}</p>
            </div>
          </div>

          <div className="iframe-container">
            <div className="iframe-titlebar !py-2">
              <AlertTriangle className="w-3.5 h-3.5" style={{ color: "#eab308" }} />
              <span className="text-[11px] text-muted-foreground">
                {isImageBlock ? "Detected text in image" : "Your comment"}
              </span>
            </div>
            <div className="p-3">
              <p
                className="text-sm text-foreground leading-relaxed break-words"
                dangerouslySetInnerHTML={{
                  __html: highlightText(
                    result.originalText,
                    result.flaggedWords.map((f) => f.word)
                  ),
                }}
              />
            </div>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Why it was flagged
            </h4>
            {result.flaggedWords.map((fw, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-secondary rounded-lg p-3 space-y-1.5"
              >
                <span className="text-destructive font-semibold text-sm">
                  "{fw.word}"
                </span>
                <p className="text-xs text-muted-foreground">{fw.reason}</p>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="text-[10px] text-muted-foreground">Try instead:</span>
                  <span className="text-xs text-ig-blue font-medium">"{fw.alternative}"</span>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="iframe-container">
            <div className="iframe-titlebar !py-2">
              <Lightbulb className="w-3.5 h-3.5" style={{ color: "#22c55e" }} />
              <span className="text-[11px] text-muted-foreground">Suggested alternative</span>
            </div>
            <div className="p-3">
              <p className="text-sm leading-relaxed" style={{ color: "#4ade80" }}>
                {result.suggestedText}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-full py-2.5 bg-ig-blue text-foreground text-sm font-semibold rounded-lg hover:opacity-90 transition-opacity"
          >
            I understand
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default HarmfulContentModal;

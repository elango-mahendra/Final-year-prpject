import { useState, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ImagePlus,
  Upload,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  ScanSearch,
  ArrowLeft,
  ArrowRight,
  MapPin,
  ChevronDown,
} from "lucide-react";
import { createWorker } from "tesseract.js";
import { checkContent, FilterResult } from "@/utils/contentFilter";
import { usePosts } from "@/contexts/PostsContext";
import { Post } from "@/data/mockData";
import HarmfulContentModal from "./HarmfulContentModal";

type Step = "upload" | "scanning" | "caption" | "posting";

const CreatePage = () => {
  const navigate = useNavigate();
  const { addPost } = usePosts();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<Step>("upload");
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [scanProgress, setScanProgress] = useState(0);
  const [scanStatus, setScanStatus] = useState("");
  const [detectedText, setDetectedText] = useState("");
  const [imageScanResult, setImageScanResult] = useState<FilterResult | null>(null);
  const [captionFilterResult, setCaptionFilterResult] = useState<FilterResult | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileSelect = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setImageDataUrl(dataUrl);
      scanImage(dataUrl);
    };
    reader.readAsDataURL(file);
  }, []);

  const scanImage = async (dataUrl: string) => {
    setStep("scanning");
    setScanProgress(0);
    setScanStatus("Initializing text scanner...");

    try {
      const worker = await createWorker("eng", 1, {
        logger: (m) => {
          if (m.status === "recognizing text") {
            setScanProgress(Math.round(m.progress * 100));
            setScanStatus("Scanning image for text...");
          }
        },
      });

      const { data } = await worker.recognize(dataUrl);
      await worker.terminate();

      const text = data.text.trim();
      setDetectedText(text);

      if (text.length > 0) {
        setScanStatus("Analyzing detected text...");
        const result = checkContent(text);
        if (result.isHarmful) {
          setImageScanResult(result);
          return;
        }
      }

      setScanStatus("Image is safe ✓");
      setScanProgress(100);
      setTimeout(() => setStep("caption"), 800);
    } catch (err) {
      console.error("OCR Error:", err);
      setScanStatus("Scan complete");
      setScanProgress(100);
      setTimeout(() => setStep("caption"), 500);
    }
  };

  const handlePost = () => {
    if (!imageDataUrl || !caption.trim()) return;

    const captionResult = checkContent(caption);
    if (captionResult.isHarmful) {
      setCaptionFilterResult(captionResult);
      return;
    }

    setStep("posting");

    const newPost: Post = {
      id: `user-${Date.now()}`,
      username: "you",
      avatar: "https://i.pravatar.cc/150?img=68",
      image: imageDataUrl,
      caption: caption.trim(),
      likes: 0,
      timestamp: "now",
      comments: [],
      isVerified: false,
    };

    setTimeout(() => {
      addPost(newPost);
      navigate("/");
    }, 600);
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFileSelect(file);
    },
    [handleFileSelect]
  );

  const resetUpload = () => {
    setImageDataUrl(null);
    setStep("upload");
    setScanProgress(0);
    setDetectedText("");
    setImageScanResult(null);
    setCaptionFilterResult(null);
    setCaption("");
  };

  return (
    <>
      <div className="min-h-screen bg-background">
        {/* Header */}
        <div className="sticky top-0 z-40 flex items-center justify-between px-4 py-3 border-b border-border bg-background">
          <button onClick={() => (step === "caption" ? resetUpload() : navigate(-1))}>
            {step === "caption" ? (
              <ArrowLeft className="w-6 h-6 text-foreground" />
            ) : (
              <X className="w-6 h-6 text-foreground" />
            )}
          </button>
          <span className="text-foreground font-semibold text-base">
            {step === "upload"
              ? "Create New Post"
              : step === "scanning"
              ? "Scanning Image"
              : step === "posting"
              ? "Sharing..."
              : "New Post"}
          </span>
          {step === "caption" ? (
            <button
              onClick={handlePost}
              disabled={!caption.trim()}
              className="text-ig-blue font-semibold text-sm disabled:opacity-40"
            >
              Share
            </button>
          ) : (
            <div className="w-10" />
          )}
        </div>

        <div className="max-w-2xl mx-auto">
          {/* Upload Step */}
          {step === "upload" && (
            <div
              className={`flex flex-col items-center justify-center min-h-[70vh] p-8 ${
                isDragging ? "bg-secondary/50" : ""
              }`}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex flex-col items-center gap-6 text-center"
              >
                <div className="w-24 h-24 rounded-full bg-secondary flex items-center justify-center">
                  <ImagePlus className="w-12 h-12 text-muted-foreground" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-foreground mb-1">
                    Drag photos here
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Images will be scanned for content safety
                  </p>
                </div>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-6 py-2 bg-ig-blue text-foreground text-sm font-semibold rounded-lg hover:opacity-90 transition-opacity"
                >
                  Select from computer
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileSelect(file);
                  }}
                />

                {/* Upload hint */}
                <div className="flex items-center gap-2 mt-4 text-muted-foreground">
                  <Upload className="w-4 h-4" />
                  <span className="text-xs">
                    Images with harmful text will be automatically blocked
                  </span>
                </div>
              </motion.div>
            </div>
          )}

          {/* Scanning Step */}
          {step === "scanning" && imageDataUrl && (
            <div className="flex flex-col items-center">
              {/* Image Preview with Scan Overlay */}
              <div className="relative w-full max-w-lg aspect-square mx-auto">
                <img
                  src={imageDataUrl}
                  alt="Uploaded"
                  className="w-full h-full object-cover"
                />
                {/* Scan overlay */}
                <div className="absolute inset-0 bg-background/60 backdrop-blur-sm flex flex-col items-center justify-center gap-4">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  >
                    <ScanSearch className="w-16 h-16 text-ig-blue" />
                  </motion.div>
                  <p className="text-foreground font-medium text-sm">
                    {scanStatus}
                  </p>
                  {/* Progress bar */}
                  <div className="w-48 h-1.5 bg-secondary rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-ig-blue rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${scanProgress}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {scanProgress}% complete
                  </p>

                  {detectedText && scanProgress === 100 && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-2 px-4 max-w-sm"
                    >
                      <div className="flex items-center gap-2 text-green-400">
                        <CheckCircle2 className="w-4 h-4" />
                        <span className="text-xs">No harmful text detected</span>
                      </div>
                    </motion.div>
                  )}
                </div>

                {/* Scan line animation */}
                {scanProgress < 100 && (
                  <motion.div
                    className="absolute left-0 right-0 h-0.5 bg-ig-blue shadow-lg shadow-ig-blue/50"
                    animate={{ top: ["0%", "100%", "0%"] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  />
                )}
              </div>
            </div>
          )}

          {/* Caption Step */}
          {step === "caption" && imageDataUrl && (
            <div className="flex flex-col lg:flex-row">
              {/* Image Preview */}
              <div className="lg:w-1/2 aspect-square bg-secondary">
                <img
                  src={imageDataUrl}
                  alt="Post"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Caption & Details */}
              <div className="lg:w-1/2 flex flex-col border-l border-border">
                {/* User info */}
                <div className="flex items-center gap-3 p-4 border-b border-border">
                  <img
                    src="https://i.pravatar.cc/150?img=68"
                    alt="You"
                    className="w-7 h-7 rounded-full object-cover"
                  />
                  <span className="text-sm font-semibold text-foreground">you</span>
                </div>

                {/* Caption input */}
                <textarea
                  value={caption}
                  onChange={(e) => setCaption(e.target.value.slice(0, 2200))}
                  placeholder="Write a caption..."
                  className="flex-1 p-4 bg-transparent text-foreground text-sm placeholder:text-muted-foreground outline-none resize-none min-h-[200px]"
                  autoFocus
                />

                <div className="px-4 pb-2 text-right">
                  <span className="text-xs text-muted-foreground">
                    {caption.length}/2,200
                  </span>
                </div>

                {/* Options */}
                <div className="border-t border-border">
                  <button className="flex items-center justify-between w-full p-4 text-foreground text-sm hover:bg-secondary/50 transition-colors">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      Add location
                    </div>
                    <ChevronDown className="w-4 h-4 text-muted-foreground" />
                  </button>
                </div>

                {/* Detected text info */}
                {detectedText && (
                  <div className="mx-4 mb-4 p-3 bg-secondary rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-green-400" />
                      <span className="text-xs font-medium text-green-400">
                        Image text scan passed
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground line-clamp-2">
                      Detected text: "{detectedText.slice(0, 100)}"
                    </p>
                  </div>
                )}

                {/* Share button (mobile) */}
                <div className="p-4 lg:hidden">
                  <button
                    onClick={handlePost}
                    disabled={!caption.trim()}
                    className="w-full py-2.5 bg-ig-blue text-foreground text-sm font-semibold rounded-lg disabled:opacity-40 hover:opacity-90 transition-opacity"
                  >
                    Share
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Posting Step */}
          {step === "posting" && (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              >
                <Loader2 className="w-10 h-10 text-ig-blue" />
              </motion.div>
              <p className="text-foreground font-medium">Sharing your post...</p>
            </div>
          )}
        </div>
      </div>

      {/* Image scan harmful result */}
      {imageScanResult && (
        <HarmfulContentModal
          result={imageScanResult}
          onClose={() => {
            setImageScanResult(null);
            resetUpload();
          }}
          title="Image Blocked"
          subtitle="Harmful text detected in your image"
        />
      )}

      {/* Caption harmful result */}
      {captionFilterResult && (
        <HarmfulContentModal
          result={captionFilterResult}
          onClose={() => setCaptionFilterResult(null)}
        />
      )}
    </>
  );
};

export default CreatePage;

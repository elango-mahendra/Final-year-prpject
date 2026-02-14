import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  MessageCircle,
  Send,
  Bookmark,
  Play,
  Music,
  MoreHorizontal,
  Volume2,
  VolumeX,
} from "lucide-react";
import { reels as initialReels, Reel, Comment, formatLikes } from "@/data/mockData";
import CommentSheet from "./CommentSheet";

const ReelsView = () => {
  const [reelsList, setReelsList] = useState(initialReels);
  const [activeIndex, setActiveIndex] = useState(0);
  const [likedReels, setLikedReels] = useState<Set<string>>(new Set());
  const [savedReels, setSavedReels] = useState<Set<string>>(new Set());
  const [showComments, setShowComments] = useState(false);
  const [activeReelId, setActiveReelId] = useState<string | null>(null);
  const [muted, setMuted] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const scrollTop = scrollRef.current.scrollTop;
    const height = scrollRef.current.clientHeight;
    const newIndex = Math.round(scrollTop / height);
    setActiveIndex(newIndex);
  };

  const toggleLike = (id: string) => {
    setLikedReels((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    setReelsList((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, likes: likedReels.has(id) ? r.likes - 1 : r.likes + 1 }
          : r
      )
    );
  };

  const openComments = (id: string) => {
    setActiveReelId(id);
    setShowComments(true);
  };

  const handleAddComment = (comment: Comment) => {
    if (!activeReelId) return;
    setReelsList((prev) =>
      prev.map((r) =>
        r.id === activeReelId
          ? { ...r, comments: [...r.comments, comment] }
          : r
      )
    );
  };

  const activeReel = reelsList.find((r) => r.id === activeReelId);

  return (
    <>
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="h-[calc(100vh-56px)] overflow-y-auto snap-y snap-mandatory scrollbar-hide"
        style={{ scrollSnapType: "y mandatory" }}
      >
        {reelsList.map((reel, i) => (
          <div
            key={reel.id}
            className="relative h-[calc(100vh-56px)] w-full snap-start bg-background"
          >
            {/* Background Image */}
            <img
              src={reel.thumbnail}
              alt={reel.caption}
              className="absolute inset-0 w-full h-full object-cover"
              loading="lazy"
            />
            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />

            {/* Play icon center */}
            <div className="absolute inset-0 flex items-center justify-center opacity-20">
              <Play className="w-16 h-16 text-foreground fill-foreground" />
            </div>

            {/* Mute toggle */}
            <button
              onClick={() => setMuted((m) => !m)}
              className="absolute top-4 right-4 p-2 bg-secondary/60 rounded-full backdrop-blur-sm"
            >
              {muted ? (
                <VolumeX className="w-4 h-4 text-foreground" />
              ) : (
                <Volume2 className="w-4 h-4 text-foreground" />
              )}
            </button>

            {/* Right side actions */}
            <div className="absolute right-3 bottom-24 flex flex-col items-center gap-5">
              <button
                className="flex flex-col items-center gap-1"
                onClick={() => toggleLike(reel.id)}
              >
                <motion.div whileTap={{ scale: 0.8 }}>
                  <Heart
                    className={`w-7 h-7 ${
                      likedReels.has(reel.id)
                        ? "text-heart fill-heart"
                        : "text-foreground"
                    }`}
                  />
                </motion.div>
                <span className="text-xs text-foreground font-medium">
                  {formatLikes(reel.likes)}
                </span>
              </button>

              <button
                className="flex flex-col items-center gap-1"
                onClick={() => openComments(reel.id)}
              >
                <motion.div whileTap={{ scale: 0.8 }}>
                  <MessageCircle className="w-7 h-7 text-foreground" />
                </motion.div>
                <span className="text-xs text-foreground font-medium">
                  {reel.comments.length}
                </span>
              </button>

              <button className="flex flex-col items-center gap-1">
                <motion.div whileTap={{ scale: 0.8 }}>
                  <Send className="w-7 h-7 text-foreground" />
                </motion.div>
              </button>

              <button
                className="flex flex-col items-center gap-1"
                onClick={() =>
                  setSavedReels((prev) => {
                    const next = new Set(prev);
                    if (next.has(reel.id)) next.delete(reel.id);
                    else next.add(reel.id);
                    return next;
                  })
                }
              >
                <motion.div whileTap={{ scale: 0.8 }}>
                  <Bookmark
                    className={`w-7 h-7 ${
                      savedReels.has(reel.id)
                        ? "text-foreground fill-foreground"
                        : "text-foreground"
                    }`}
                  />
                </motion.div>
              </button>

              <button>
                <MoreHorizontal className="w-6 h-6 text-foreground" />
              </button>

              {/* Music disc */}
              <motion.div
                animate={{ rotate: activeIndex === i ? 360 : 0 }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                className="w-7 h-7 rounded-md overflow-hidden border border-border"
              >
                <img
                  src={reel.avatar}
                  alt="music"
                  className="w-full h-full object-cover"
                />
              </motion.div>
            </div>

            {/* Bottom info */}
            <div className="absolute bottom-4 left-3 right-16 space-y-2">
              <div className="flex items-center gap-2">
                <img
                  src={reel.avatar}
                  alt={reel.username}
                  className="w-8 h-8 rounded-full object-cover border border-border"
                />
                <span className="text-sm font-semibold text-foreground">
                  {reel.username}
                </span>
                <button className="text-xs text-foreground border border-foreground rounded px-2 py-0.5 font-medium">
                  Follow
                </button>
              </div>
              <p className="text-sm text-foreground line-clamp-2">
                {reel.caption}
              </p>
              <div className="flex items-center gap-2">
                <Music className="w-3 h-3 text-foreground" />
                <div className="overflow-hidden max-w-[200px]">
                  <motion.p
                    animate={{ x: [-200, 200] }}
                    transition={{
                      duration: 8,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    className="text-xs text-foreground whitespace-nowrap"
                  >
                    {reel.music}
                  </motion.p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {activeReel && (
        <CommentSheet
          open={showComments}
          onClose={() => {
            setShowComments(false);
            setActiveReelId(null);
          }}
          comments={activeReel.comments}
          onAddComment={handleAddComment}
          postUsername={activeReel.username}
        />
      )}
    </>
  );
};

export default ReelsView;

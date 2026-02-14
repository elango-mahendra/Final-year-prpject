import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  MessageCircle,
  Send,
  Bookmark,
  MoreHorizontal,
  BadgeCheck,
} from "lucide-react";
import { Post, Comment, formatLikes } from "@/data/mockData";
import CommentSheet from "./CommentSheet";

interface FeedPostProps {
  post: Post;
}

const FeedPost = ({ post }: FeedPostProps) => {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [likesCount, setLikesCount] = useState(post.likes);
  const [comments, setComments] = useState<Comment[]>(post.comments);
  const [showHeart, setShowHeart] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [shared, setShared] = useState(false);
  const lastTap = useRef(0);

  const handleDoubleTap = () => {
    const now = Date.now();
    if (now - lastTap.current < 300) {
      if (!liked) {
        setLiked(true);
        setLikesCount((c) => c + 1);
      }
      setShowHeart(true);
      setTimeout(() => setShowHeart(false), 1000);
    }
    lastTap.current = now;
  };

  const toggleLike = () => {
    setLiked((prev) => !prev);
    setLikesCount((c) => (liked ? c - 1 : c + 1));
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(`https://instagram.com/p/${post.id}`);
    setShared(true);
    setTimeout(() => setShared(false), 2000);
  };

  const handleAddComment = (comment: Comment) => {
    setComments((prev) => [...prev, comment]);
  };

  return (
    <>
      <article className="border-b border-border">
        {/* Header */}
        <div className="flex items-center justify-between px-3 py-2.5">
          <div className="flex items-center gap-2.5">
            <div className="story-gradient-ring">
              <div className="bg-background rounded-full p-[1.5px]">
                <img
                  src={post.avatar}
                  alt={post.username}
                  className="w-8 h-8 rounded-full object-cover"
                  loading="lazy"
                />
              </div>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1">
                <span className="text-sm font-semibold text-foreground">
                  {post.username}
                </span>
                {post.isVerified && (
                  <BadgeCheck className="w-3.5 h-3.5 text-ig-blue fill-ig-blue" />
                )}
              </div>
              {post.location && (
                <span className="text-[11px] text-muted-foreground">
                  {post.location}
                </span>
              )}
            </div>
          </div>
          <button className="p-1 hover:opacity-60 transition-opacity">
            <MoreHorizontal className="w-5 h-5 text-foreground" />
          </button>
        </div>

        {/* Image */}
        <div
          className="relative w-full aspect-square bg-secondary cursor-pointer select-none"
          onClick={handleDoubleTap}
        >
          <img
            src={post.image}
            alt={post.caption}
            className="w-full h-full object-cover"
            loading="lazy"
          />
          <AnimatePresence>
            {showHeart && (
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 1.5, opacity: 0 }}
                transition={{ duration: 0.4 }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <Heart className="w-24 h-24 text-foreground double-tap-heart fill-foreground" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Action Bar */}
        <div className="flex items-center justify-between px-3 py-2.5">
          <div className="flex items-center gap-4">
            <motion.button
              whileTap={{ scale: 0.8 }}
              onClick={toggleLike}
              aria-label="Like"
            >
              <Heart
                className={`w-6 h-6 transition-colors ${
                  liked ? "text-heart fill-heart" : "text-foreground"
                }`}
              />
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.8 }}
              onClick={() => setShowComments(true)}
              aria-label="Comment"
            >
              <MessageCircle className="w-6 h-6 text-foreground" />
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.8 }}
              onClick={handleShare}
              className="relative"
              aria-label="Share"
            >
              <Send className="w-6 h-6 text-foreground" />
              <AnimatePresence>
                {shared && (
                  <motion.span
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: -8 }}
                    exit={{ opacity: 0 }}
                    className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] text-ig-blue whitespace-nowrap"
                  >
                    Link copied!
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
          <motion.button
            whileTap={{ scale: 0.8 }}
            onClick={() => setSaved((s) => !s)}
            aria-label="Save"
          >
            <Bookmark
              className={`w-6 h-6 transition-colors ${
                saved ? "text-foreground fill-foreground" : "text-foreground"
              }`}
            />
          </motion.button>
        </div>

        {/* Likes */}
        <div className="px-3 pb-1">
          <span className="text-sm font-semibold text-foreground">
            {formatLikes(likesCount)} likes
          </span>
        </div>

        {/* Caption */}
        <div className="px-3 pb-1">
          <span className="text-sm">
            <span className="font-semibold text-foreground mr-1.5">
              {post.username}
            </span>
            <span className="text-foreground">{post.caption}</span>
          </span>
        </div>

        {/* Comments link */}
        {comments.length > 0 && (
          <button
            className="px-3 pb-1 text-sm text-muted-foreground"
            onClick={() => setShowComments(true)}
          >
            View all {comments.length} comments
          </button>
        )}

        {/* Timestamp */}
        <div className="px-3 pb-3">
          <span className="text-[10px] text-muted-foreground uppercase tracking-wide">
            {post.timestamp} ago
          </span>
        </div>
      </article>

      <CommentSheet
        open={showComments}
        onClose={() => setShowComments(false)}
        comments={comments}
        onAddComment={handleAddComment}
        postUsername={post.username}
      />
    </>
  );
};

export default FeedPost;

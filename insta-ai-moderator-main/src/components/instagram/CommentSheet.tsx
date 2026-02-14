import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Send, Heart } from "lucide-react";
import { Comment } from "@/data/mockData";
import { checkContent, FilterResult } from "@/utils/contentFilter";
import HarmfulContentModal from "./HarmfulContentModal";
import { motion } from "framer-motion";

interface CommentSheetProps {
  open: boolean;
  onClose: () => void;
  comments: Comment[];
  onAddComment: (comment: Comment) => void;
  postUsername: string;
}

const CommentSheet = ({
  open,
  onClose,
  comments,
  onAddComment,
  postUsername,
}: CommentSheetProps) => {
  const [text, setText] = useState("");
  const [filterResult, setFilterResult] = useState<FilterResult | null>(null);
  const [likedComments, setLikedComments] = useState<Set<string>>(new Set());

  const handleSubmit = () => {
    if (!text.trim()) return;
    const result = checkContent(text);

    if (result.isHarmful) {
      setFilterResult(result);
      return;
    }

    const newComment: Comment = {
      id: `user-${Date.now()}`,
      username: "you",
      avatar: "https://i.pravatar.cc/150?img=68",
      text: text.trim(),
      timestamp: "now",
      likes: 0,
    };
    onAddComment(newComment);
    setText("");
  };

  const toggleCommentLike = (id: string) => {
    setLikedComments((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <>
      <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
        <SheetContent
          side="bottom"
          className="h-[70vh] bg-popover border-border rounded-t-2xl p-0 flex flex-col"
        >
          <SheetHeader className="border-b border-border py-3 px-4">
            <SheetTitle className="text-foreground text-sm font-semibold text-center">
              Comments
            </SheetTitle>
          </SheetHeader>

          {/* Comments List */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
            {comments.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                <p className="text-xl font-semibold text-foreground">No comments yet</p>
                <p className="text-sm mt-1">Start the conversation.</p>
              </div>
            )}
            {comments.map((comment, i) => (
              <motion.div
                key={comment.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex gap-3"
              >
                <img
                  src={comment.avatar}
                  alt={comment.username}
                  className="w-8 h-8 rounded-full object-cover flex-shrink-0 mt-0.5"
                  loading="lazy"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm">
                    <span className="font-semibold text-foreground mr-1.5">
                      {comment.username}
                    </span>
                    <span className="text-foreground">{comment.text}</span>
                  </p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-[11px] text-muted-foreground">
                      {comment.timestamp}
                    </span>
                    <button className="text-[11px] text-muted-foreground font-semibold">
                      Reply
                    </button>
                  </div>
                </div>
                <button
                  className="flex-shrink-0 mt-2"
                  onClick={() => toggleCommentLike(comment.id)}
                >
                  <Heart
                    className={`w-3.5 h-3.5 transition-colors ${
                      likedComments.has(comment.id)
                        ? "text-heart fill-heart"
                        : "text-muted-foreground"
                    }`}
                  />
                </button>
              </motion.div>
            ))}
          </div>

          {/* Input */}
          <div className="border-t border-border px-4 py-3 flex items-center gap-3">
            <img
              src="https://i.pravatar.cc/150?img=68"
              alt="You"
              className="w-8 h-8 rounded-full object-cover"
            />
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              placeholder={`Add a comment for ${postUsername}...`}
              className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
            />
            {text.trim() && (
              <motion.button
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                onClick={handleSubmit}
                className="text-ig-blue font-semibold text-sm"
              >
                Post
              </motion.button>
            )}
          </div>
        </SheetContent>
      </Sheet>

      {filterResult && (
        <HarmfulContentModal
          result={filterResult}
          onClose={() => setFilterResult(null)}
        />
      )}
    </>
  );
};

export default CommentSheet;

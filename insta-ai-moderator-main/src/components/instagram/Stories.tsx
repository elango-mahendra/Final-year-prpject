import { useState } from "react";
import { stories as initialStories, Story } from "@/data/mockData";
import { Plus } from "lucide-react";

const Stories = () => {
  const [storiesList, setStoriesList] = useState<Story[]>(initialStories);

  const handleStoryClick = (id: string) => {
    setStoriesList((prev) =>
      prev.map((s) => (s.id === id ? { ...s, viewed: true } : s))
    );
  };

  return (
    <div className="flex gap-4 px-4 py-3 overflow-x-auto scrollbar-hide border-b border-border">
      {storiesList.map((story, i) => (
        <button
          key={story.id}
          className="flex flex-col items-center gap-1 min-w-[66px]"
          onClick={() => handleStoryClick(story.id)}
        >
          <div className="relative">
            <div
              className={
                i === 0
                  ? "rounded-full p-[2.5px] bg-secondary"
                  : story.viewed
                  ? "story-gradient-ring-viewed"
                  : "story-gradient-ring"
              }
            >
              <div className="bg-background rounded-full p-[2px]">
                <img
                  src={story.avatar}
                  alt={story.username}
                  className="w-14 h-14 rounded-full object-cover"
                  loading="lazy"
                />
              </div>
            </div>
            {i === 0 && (
              <div className="absolute -bottom-0.5 -right-0.5 bg-ig-blue rounded-full p-0.5 border-2 border-background">
                <Plus className="w-3 h-3 text-foreground" strokeWidth={3} />
              </div>
            )}
          </div>
          <span className="text-[11px] text-muted-foreground truncate w-16 text-center">
            {story.username}
          </span>
        </button>
      ))}
    </div>
  );
};

export default Stories;

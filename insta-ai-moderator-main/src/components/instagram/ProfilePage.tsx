import { Grid3X3, Film, Bookmark, Settings, ChevronDown } from "lucide-react";
import { useState } from "react";

const ProfilePage = () => {
  const [activeTab, setActiveTab] = useState<"posts" | "reels" | "saved">("posts");

  const profilePosts = Array.from({ length: 12 }, (_, i) => ({
    id: i,
    src: `https://picsum.photos/seed/profile${i}/300/300`,
  }));

  return (
    <div>
      {/* Profile Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-border">
        <div className="flex items-center gap-1">
          <span className="text-foreground font-semibold">you</span>
          <ChevronDown className="w-3 h-3 text-foreground" />
        </div>
        <Settings className="w-6 h-6 text-foreground" />
      </div>

      {/* Profile Info */}
      <div className="px-4 py-4">
        <div className="flex items-center gap-6">
          <div className="story-gradient-ring">
            <div className="bg-background rounded-full p-[2px]">
              <img
                src="https://i.pravatar.cc/150?img=68"
                alt="Profile"
                className="w-20 h-20 rounded-full object-cover"
              />
            </div>
          </div>
          <div className="flex gap-8">
            <div className="text-center">
              <span className="text-foreground font-bold text-lg">48</span>
              <p className="text-xs text-muted-foreground">Posts</p>
            </div>
            <div className="text-center">
              <span className="text-foreground font-bold text-lg">1.2K</span>
              <p className="text-xs text-muted-foreground">Followers</p>
            </div>
            <div className="text-center">
              <span className="text-foreground font-bold text-lg">892</span>
              <p className="text-xs text-muted-foreground">Following</p>
            </div>
          </div>
        </div>

        <div className="mt-3">
          <p className="text-sm font-semibold text-foreground">Your Name</p>
          <p className="text-sm text-muted-foreground">Digital creator ✨</p>
          <p className="text-sm text-muted-foreground">Living my best life 🌍</p>
        </div>

        <div className="flex gap-2 mt-3">
          <button className="flex-1 py-1.5 bg-secondary text-foreground text-sm font-semibold rounded-lg">
            Edit Profile
          </button>
          <button className="flex-1 py-1.5 bg-secondary text-foreground text-sm font-semibold rounded-lg">
            Share Profile
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-t border-border">
        <button
          onClick={() => setActiveTab("posts")}
          className={`flex-1 py-3 flex justify-center border-b ${
            activeTab === "posts" ? "border-foreground" : "border-transparent"
          }`}
        >
          <Grid3X3
            className={`w-5 h-5 ${
              activeTab === "posts" ? "text-foreground" : "text-muted-foreground"
            }`}
          />
        </button>
        <button
          onClick={() => setActiveTab("reels")}
          className={`flex-1 py-3 flex justify-center border-b ${
            activeTab === "reels" ? "border-foreground" : "border-transparent"
          }`}
        >
          <Film
            className={`w-5 h-5 ${
              activeTab === "reels" ? "text-foreground" : "text-muted-foreground"
            }`}
          />
        </button>
        <button
          onClick={() => setActiveTab("saved")}
          className={`flex-1 py-3 flex justify-center border-b ${
            activeTab === "saved" ? "border-foreground" : "border-transparent"
          }`}
        >
          <Bookmark
            className={`w-5 h-5 ${
              activeTab === "saved" ? "text-foreground" : "text-muted-foreground"
            }`}
          />
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-3 gap-0.5">
        {profilePosts.map((post) => (
          <div key={post.id} className="aspect-square bg-secondary">
            <img
              src={post.src}
              alt="Post"
              className="w-full h-full object-cover cursor-pointer hover:opacity-80 transition-opacity"
              loading="lazy"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProfilePage;

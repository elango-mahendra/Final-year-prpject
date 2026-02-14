import { Search as SearchIcon } from "lucide-react";
import { useState } from "react";

const categories = ["IGTV", "Shop", "Style", "Sports", "Auto", "Music", "Food", "Travel", "Art"];

const SearchPage = () => {
  const [query, setQuery] = useState("");

  const images = Array.from({ length: 24 }, (_, i) => ({
    id: i,
    src: `https://picsum.photos/seed/explore${i}/300/300`,
    isLarge: i % 5 === 0,
  }));

  return (
    <div className="pb-4">
      {/* Search Bar */}
      <div className="px-4 py-2">
        <div className="flex items-center gap-2 bg-secondary rounded-lg px-3 py-2">
          <SearchIcon className="w-4 h-4 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search"
            className="bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none flex-1"
          />
        </div>
      </div>

      {/* Categories */}
      <div className="flex gap-2 px-4 py-2 overflow-x-auto scrollbar-hide">
        {categories.map((cat) => (
          <button
            key={cat}
            className="px-4 py-1.5 bg-secondary text-foreground text-xs font-semibold rounded-lg whitespace-nowrap hover:bg-muted transition-colors"
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Explore Grid */}
      <div className="grid grid-cols-3 gap-0.5 mt-1">
        {images.map((img) => (
          <div
            key={img.id}
            className={`aspect-square bg-secondary overflow-hidden ${
              img.isLarge ? "row-span-2 col-span-1" : ""
            }`}
          >
            <img
              src={img.src}
              alt="Explore"
              className="w-full h-full object-cover hover:opacity-80 transition-opacity cursor-pointer"
              loading="lazy"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default SearchPage;

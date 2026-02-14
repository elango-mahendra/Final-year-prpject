export interface Comment {
  id: string;
  username: string;
  avatar: string;
  text: string;
  timestamp: string;
  likes: number;
}

export interface Post {
  id: string;
  username: string;
  avatar: string;
  image: string;
  caption: string;
  likes: number;
  timestamp: string;
  comments: Comment[];
  location?: string;
  isVerified?: boolean;
}

export interface Story {
  id: string;
  username: string;
  avatar: string;
  viewed: boolean;
}

export interface Reel {
  id: string;
  username: string;
  avatar: string;
  thumbnail: string;
  caption: string;
  likes: number;
  comments: Comment[];
  music: string;
  isVerified?: boolean;
}

export const stories: Story[] = [
  { id: "s0", username: "Your Story", avatar: "https://i.pravatar.cc/150?img=68", viewed: false },
  { id: "s1", username: "chrisevans", avatar: "https://i.pravatar.cc/150?img=11", viewed: false },
  { id: "s2", username: "zendaya", avatar: "https://i.pravatar.cc/150?img=5", viewed: false },
  { id: "s3", username: "therock", avatar: "https://i.pravatar.cc/150?img=12", viewed: true },
  { id: "s4", username: "selenagomez", avatar: "https://i.pravatar.cc/150?img=9", viewed: false },
  { id: "s5", username: "tomholland", avatar: "https://i.pravatar.cc/150?img=13", viewed: true },
  { id: "s6", username: "arianagrande", avatar: "https://i.pravatar.cc/150?img=25", viewed: false },
  { id: "s7", username: "keanu", avatar: "https://i.pravatar.cc/150?img=14", viewed: false },
  { id: "s8", username: "emmastone", avatar: "https://i.pravatar.cc/150?img=20", viewed: true },
  { id: "s9", username: "gordonramsay", avatar: "https://i.pravatar.cc/150?img=15", viewed: false },
];

export const posts: Post[] = [
  {
    id: "p1",
    username: "chrisevans",
    avatar: "https://i.pravatar.cc/150?img=11",
    image: "https://picsum.photos/seed/marvel1/600/600",
    caption: "Just another day saving the world 🌍 #Avengers",
    likes: 2847293,
    timestamp: "2h",
    isVerified: true,
    location: "Boston, Massachusetts",
    comments: [
      { id: "c1", username: "rdj_official", avatar: "https://i.pravatar.cc/150?img=53", text: "Miss you 3000 ❤️", timestamp: "1h", likes: 48293 },
      { id: "c2", username: "scarjo_fan", avatar: "https://i.pravatar.cc/150?img=44", text: "Captain forever! 🛡️", timestamp: "45m", likes: 2841 },
    ],
  },
  {
    id: "p2",
    username: "zendaya",
    avatar: "https://i.pravatar.cc/150?img=5",
    image: "https://picsum.photos/seed/fashion2/600/750",
    caption: "Feeling the vibes ✨ @voguemagazine",
    likes: 5192847,
    timestamp: "4h",
    isVerified: true,
    location: "Paris, France",
    comments: [
      { id: "c3", username: "tomholland", avatar: "https://i.pravatar.cc/150?img=13", text: "😍😍😍", timestamp: "3h", likes: 94827 },
    ],
  },
  {
    id: "p3",
    username: "therock",
    avatar: "https://i.pravatar.cc/150?img=12",
    image: "https://picsum.photos/seed/gym3/600/600",
    caption: "Rise and grind 💪 4am club. No days off. #ProjectRock",
    likes: 3948271,
    timestamp: "6h",
    isVerified: true,
    location: "Iron Paradise",
    comments: [
      { id: "c4", username: "kevinhart", avatar: "https://i.pravatar.cc/150?img=60", text: "I wake up at 3am 😤", timestamp: "5h", likes: 72918 },
      { id: "c5", username: "fitnesslover", avatar: "https://i.pravatar.cc/150?img=32", text: "Absolute beast! 🔥", timestamp: "4h", likes: 1293 },
    ],
  },
  {
    id: "p4",
    username: "selenagomez",
    avatar: "https://i.pravatar.cc/150?img=9",
    image: "https://picsum.photos/seed/golden4/600/750",
    caption: "Golden hour 🌅 grateful for every moment",
    likes: 8294718,
    timestamp: "8h",
    isVerified: true,
    comments: [
      { id: "c6", username: "taylorswift", avatar: "https://i.pravatar.cc/150?img=47", text: "Stunning queen! 👑", timestamp: "7h", likes: 182947 },
    ],
  },
  {
    id: "p5",
    username: "tomholland2013",
    avatar: "https://i.pravatar.cc/150?img=13",
    image: "https://picsum.photos/seed/adventure5/600/600",
    caption: "Adventure awaits! 🏔 Spider-Man who?",
    likes: 4182937,
    timestamp: "10h",
    isVerified: true,
    location: "Swiss Alps",
    comments: [
      { id: "c7", username: "zendaya", avatar: "https://i.pravatar.cc/150?img=5", text: "Be careful up there! 😰❤️", timestamp: "9h", likes: 284719 },
    ],
  },
  {
    id: "p6",
    username: "arianagrande",
    avatar: "https://i.pravatar.cc/150?img=25",
    image: "https://picsum.photos/seed/concert6/600/600",
    caption: "thank u, next 🎵✨ best tour ever",
    likes: 6294817,
    timestamp: "12h",
    isVerified: true,
    location: "Madison Square Garden",
    comments: [
      { id: "c8", username: "musicfan", avatar: "https://i.pravatar.cc/150?img=36", text: "Voice of an angel! 🎤", timestamp: "11h", likes: 9284 },
    ],
  },
  {
    id: "p7",
    username: "keanureeves",
    avatar: "https://i.pravatar.cc/150?img=14",
    image: "https://picsum.photos/seed/moto7/600/600",
    caption: "Be excellent to each other 🏍 #JohnWick",
    likes: 3847291,
    timestamp: "14h",
    isVerified: true,
    comments: [
      { id: "c9", username: "moviebuff", avatar: "https://i.pravatar.cc/150?img=51", text: "National treasure 🙌", timestamp: "13h", likes: 48291 },
    ],
  },
  {
    id: "p8",
    username: "emmastone",
    avatar: "https://i.pravatar.cc/150?img=20",
    image: "https://picsum.photos/seed/redcarpet8/600/750",
    caption: "Red carpet ready 💃 #Oscars",
    likes: 2948172,
    timestamp: "16h",
    isVerified: true,
    location: "Los Angeles, California",
    comments: [
      { id: "c10", username: "ryangosling", avatar: "https://i.pravatar.cc/150?img=57", text: "La La Land vibes forever 🌟", timestamp: "15h", likes: 93847 },
    ],
  },
  {
    id: "p9",
    username: "gordonramsay",
    avatar: "https://i.pravatar.cc/150?img=15",
    image: "https://picsum.photos/seed/food9/600/600",
    caption: "Dinner is served 🍽 Wellington perfection.",
    likes: 1847291,
    timestamp: "18h",
    isVerified: true,
    location: "Hell's Kitchen",
    comments: [
      { id: "c11", username: "foodlover", avatar: "https://i.pravatar.cc/150?img=41", text: "Finally something that's not RAW 😂", timestamp: "17h", likes: 39281 },
    ],
  },
  {
    id: "p10",
    username: "natalieportman",
    avatar: "https://i.pravatar.cc/150?img=26",
    image: "https://picsum.photos/seed/travel10/600/750",
    caption: "Exploring new horizons 🌊 #wanderlust",
    likes: 2184729,
    timestamp: "20h",
    isVerified: true,
    location: "Santorini, Greece",
    comments: [
      { id: "c12", username: "travelbug", avatar: "https://i.pravatar.cc/150?img=38", text: "Dream destination! 😍", timestamp: "19h", likes: 4829 },
    ],
  },
];

export const reels: Reel[] = [
  {
    id: "r1",
    username: "dancequeen",
    avatar: "https://i.pravatar.cc/150?img=29",
    thumbnail: "https://picsum.photos/seed/reel1/400/700",
    caption: "New choreo 💃🔥 who's learning this? #dance #viral",
    likes: 892741,
    music: "Flowers - Miley Cyrus",
    comments: [
      { id: "rc1", username: "dancer99", avatar: "https://i.pravatar.cc/150?img=33", text: "Tutorial please! 🙏", timestamp: "30m", likes: 482 },
    ],
  },
  {
    id: "r2",
    username: "comedyking",
    avatar: "https://i.pravatar.cc/150?img=59",
    thumbnail: "https://picsum.photos/seed/reel2/400/700",
    caption: "When Monday hits different 😂 #relatable #comedy",
    likes: 1293847,
    music: "Original Audio - comedyking",
    comments: [
      { id: "rc2", username: "laughlover", avatar: "https://i.pravatar.cc/150?img=42", text: "I'm in this video and I don't like it 😭", timestamp: "1h", likes: 928 },
    ],
  },
  {
    id: "r3",
    username: "chefmaria",
    avatar: "https://i.pravatar.cc/150?img=23",
    thumbnail: "https://picsum.photos/seed/reel3/400/700",
    caption: "60-second pasta recipe 🍝 Save this! #cooking #food",
    likes: 574829,
    music: "That's Amore - Dean Martin",
    comments: [
      { id: "rc3", username: "foodies", avatar: "https://i.pravatar.cc/150?img=45", text: "Making this tonight! 🤤", timestamp: "2h", likes: 291 },
    ],
  },
  {
    id: "r4",
    username: "fitnessguru",
    avatar: "https://i.pravatar.cc/150?img=52",
    thumbnail: "https://picsum.photos/seed/reel4/400/700",
    caption: "5-min ab workout 🔥 No equipment needed! #fitness",
    likes: 384729,
    music: "Eye of the Tiger - Survivor",
    comments: [
      { id: "rc4", username: "gymrat", avatar: "https://i.pravatar.cc/150?img=58", text: "My abs are crying 😩💪", timestamp: "3h", likes: 183 },
    ],
  },
  {
    id: "r5",
    username: "traveljunkie",
    avatar: "https://i.pravatar.cc/150?img=17",
    thumbnail: "https://picsum.photos/seed/reel5/400/700",
    caption: "Bali sunsets hit different 🌅 #travel #bali #paradise",
    likes: 729481,
    music: "Island In The Sun - Weezer",
    comments: [
      { id: "rc5", username: "wanderer", avatar: "https://i.pravatar.cc/150?img=21", text: "Adding to my bucket list! ✈️", timestamp: "4h", likes: 392 },
    ],
  },
  {
    id: "r6",
    username: "musicvibes",
    avatar: "https://i.pravatar.cc/150?img=31",
    thumbnail: "https://picsum.photos/seed/reel6/400/700",
    caption: "Guitar cover of your favorite song 🎸 #music #cover",
    likes: 482917,
    music: "Original Audio - musicvibes",
    comments: [
      { id: "rc6", username: "melodymaker", avatar: "https://i.pravatar.cc/150?img=48", text: "Chills. Literal chills. 🥶🔥", timestamp: "5h", likes: 571 },
    ],
  },
];

export const formatLikes = (n: number): string => {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}K`;
  return n.toString();
};

import { ReactNode } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Home,
  Search,
  Compass,
  Film,
  Heart,
  PlusSquare,
  User,
  Menu,
  Send,
  MessageCircle,
} from "lucide-react";

interface LayoutProps {
  children: ReactNode;
  hideHeader?: boolean;
}

const navItems = [
  { icon: Home, path: "/", label: "Home" },
  { icon: Search, path: "/search", label: "Search" },
  { icon: Compass, path: "/search", label: "Explore" },
  { icon: Film, path: "/reels", label: "Reels" },
  { icon: MessageCircle, path: "/", label: "Messages" },
  { icon: Heart, path: "/", label: "Notifications" },
  { icon: PlusSquare, path: "/create", label: "Create" },
  { icon: User, path: "/profile", label: "Profile" },
];

const mobileNavItems = [
  { icon: Home, path: "/", label: "Home" },
  { icon: Search, path: "/search", label: "Search" },
  { icon: PlusSquare, path: "/create", label: "Create" },
  { icon: Film, path: "/reels", label: "Reels" },
  { icon: User, path: "/profile", label: "Profile" },
];

const Layout = ({ children, hideHeader }: LayoutProps) => {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path: string, label: string) => {
    if (label === "Home") return location.pathname === "/";
    return location.pathname === path;
  };

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col fixed left-0 top-0 h-full w-[72px] xl:w-[244px] border-r border-border bg-background z-50 py-6 px-3">
        {/* Logo */}
        <button
          onClick={() => navigate("/")}
          className="mb-8 px-3"
        >
          <span className="hidden xl:block font-instagram text-2xl text-foreground">
            Instagram
          </span>
          <span className="block xl:hidden">
            <svg viewBox="0 0 24 24" className="w-6 h-6 text-foreground" fill="currentColor">
              <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
            </svg>
          </span>
        </button>

        {/* Nav Items */}
        <nav className="flex-1 space-y-1">
          {navItems.map(({ icon: Icon, path, label }) => (
            <button
              key={label}
              onClick={() => navigate(path)}
              className={`flex items-center gap-4 w-full px-3 py-3 rounded-lg transition-all hover:bg-secondary group ${
                isActive(path, label) ? "font-bold" : ""
              }`}
            >
              <Icon
                className={`w-6 h-6 flex-shrink-0 ${
                  isActive(path, label) ? "text-foreground" : "text-foreground"
                }`}
                fill={isActive(path, label) ? "currentColor" : "none"}
                strokeWidth={isActive(path, label) ? 2.5 : 1.5}
              />
              <span className="hidden xl:block text-foreground text-[15px]">
                {label}
              </span>
            </button>
          ))}
        </nav>

        {/* More */}
        <button className="flex items-center gap-4 w-full px-3 py-3 rounded-lg hover:bg-secondary transition-all">
          <Menu className="w-6 h-6 text-foreground" strokeWidth={1.5} />
          <span className="hidden xl:block text-foreground text-[15px]">More</span>
        </button>
      </aside>

      {/* Main Content */}
      <div className="flex-1 lg:ml-[72px] xl:ml-[244px]">
        {/* Mobile Header */}
        {!hideHeader && (
          <header className="lg:hidden sticky top-0 z-50 flex items-center justify-between px-4 py-3 bg-background border-b border-border">
            <h1
              className="font-instagram text-3xl text-foreground cursor-pointer"
              onClick={() => navigate("/")}
            >
              Instagram
            </h1>
            <div className="flex items-center gap-5">
              <Heart className="w-6 h-6 text-foreground cursor-pointer hover:opacity-60 transition-opacity" />
              <Send className="w-6 h-6 text-foreground cursor-pointer hover:opacity-60 transition-opacity" />
            </div>
          </header>
        )}

        <main className="pb-16 lg:pb-0">{children}</main>

        {/* Mobile Bottom Nav */}
        <nav className="lg:hidden fixed bottom-0 left-0 w-full bg-background border-t border-border z-50">
          <div className="flex items-center justify-around py-2">
            {mobileNavItems.map(({ icon: Icon, path, label }) => (
              <button
                key={label}
                onClick={() => navigate(path)}
                className="flex flex-col items-center p-2 transition-opacity hover:opacity-70"
                aria-label={label}
              >
                <Icon
                  className={`w-6 h-6 ${
                    isActive(path, label) ? "text-foreground" : "text-muted-foreground"
                  }`}
                  fill={isActive(path, label) ? "currentColor" : "none"}
                  strokeWidth={isActive(path, label) ? 2.5 : 1.5}
                />
              </button>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
};

export default Layout;

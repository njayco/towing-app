import { useLocation, Link } from "wouter";
import { Home, Wrench, MapPin, Headphones, User } from "lucide-react";

const navItems = [
  { label: "Home", path: "/home", icon: Home },
  { label: "Request", path: "/request", icon: Wrench },
  { label: "Track", path: "/track", icon: MapPin },
  { label: "Support", path: "/support", icon: Headphones },
  { label: "Profile", path: "/profile", icon: User },
];

export default function BottomNavBar() {
  const [location] = useLocation();

  const isActive = (path: string) => {
    if (path === "/home") return location === "/home";
    return location.startsWith(path);
  };

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 flex items-center justify-center"
      data-testid="bottom-nav"
    >
      <div
        className="flex items-center justify-around mx-auto mb-3 px-2 py-1"
        style={{
          width: "min(420px, calc(100% - 24px))",
          background: "rgba(15, 15, 18, 0.85)",
          backdropFilter: "blur(24px) saturate(180%)",
          WebkitBackdropFilter: "blur(24px) saturate(180%)",
          borderRadius: "16px",
          border: "1px solid rgba(255,255,255,0.08)",
          boxShadow: "0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)",
        }}
      >
        {navItems.map((item) => {
          const active = isActive(item.path);
          const Icon = item.icon;
          return (
            <Link key={item.path} href={item.path}>
              <button
                className="flex flex-col items-center gap-0.5 px-3 py-2 rounded-md transition-all duration-200 no-default-hover-elevate no-default-active-elevate"
                style={{
                  color: active ? "#fff" : "rgba(255,255,255,0.45)",
                  background: active ? "rgba(255,255,255,0.08)" : "transparent",
                }}
                data-testid={`nav-${item.label.toLowerCase()}`}
              >
                <Icon
                  size={20}
                  strokeWidth={active ? 2.2 : 1.5}
                  style={{
                    filter: active ? "drop-shadow(0 0 6px rgba(220,38,38,0.5))" : "none",
                    color: active ? "#ef4444" : undefined,
                  }}
                />
                <span
                  className="text-[10px] font-semibold tracking-wider uppercase"
                  style={{ color: active ? "#ef4444" : undefined }}
                >
                  {item.label}
                </span>
              </button>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

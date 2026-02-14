import { useLocation } from "wouter";
import { Wrench, MapPin, DollarSign, Phone } from "lucide-react";
import GlassPanel from "@/components/GlassPanel";

export default function Home() {
  const [, navigate] = useLocation();

  const tiles = [
    {
      icon: <Wrench size={28} strokeWidth={1.5} />,
      label: "REQUEST HELP",
      sublabel: "Elite Transport",
      onClick: () => navigate("/request"),
      highlight: true,
    },
    {
      icon: <MapPin size={28} strokeWidth={1.5} />,
      label: "TRACK REQUEST",
      sublabel: "Track request for me",
      onClick: () => navigate("/track"),
    },
    {
      icon: <DollarSign size={28} strokeWidth={1.5} />,
      label: "SERVICES & PRICING",
      sublabel: "Services & Pricing",
      onClick: () => navigate("/support"),
    },
    {
      icon: <Phone size={28} strokeWidth={1.5} />,
      label: "CALL FRANKIE'S",
      sublabel: "(516) 643-7037",
      onClick: () => window.open("tel:+15166437037"),
    },
  ];

  return (
    <div className="w-full max-w-md p-4 pb-24">
      <div
        className="rounded-md overflow-hidden"
        style={{
          background: "rgba(20, 20, 25, 0.92)",
          backdropFilter: "blur(32px)",
          border: "1px solid rgba(255,255,255,0.08)",
          boxShadow: "0 8px 32px rgba(0,0,0,0.25)",
        }}
      >
        <div className="flex items-center gap-3 px-5 pt-5 pb-4">
          <div className="flex items-center gap-2">
            <Wrench size={18} className="text-white/70" />
            <span className="text-white/90 text-sm font-semibold tracking-wider uppercase">
              FRANKIE'S
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-1 px-2 pb-2">
          {tiles.map((tile) => (
            <button
              key={tile.label}
              onClick={tile.onClick}
              className="flex flex-col px-4 py-3.5 rounded-md transition-all duration-200 text-left no-default-hover-elevate no-default-active-elevate"
              style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
              data-testid={`home-tile-${tile.label.toLowerCase().replace(/\s+/g, "-")}`}
            >
              <span
                className="text-sm font-bold tracking-wider uppercase"
                style={{ color: tile.highlight ? "#ef4444" : "#ffffff" }}
              >
                {tile.label}
              </span>
              {tile.sublabel && (
                <span className="text-[11px] text-white/40 mt-0.5">{tile.sublabel}</span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

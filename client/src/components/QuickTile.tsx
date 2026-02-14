import { type ReactNode } from "react";

interface QuickTileProps {
  icon: ReactNode;
  label: string;
  sublabel?: string;
  onClick?: () => void;
  variant?: "default" | "highlight";
  badge?: ReactNode;
}

export default function QuickTile({ icon, label, sublabel, onClick, variant = "default", badge }: QuickTileProps) {
  const isHighlight = variant === "highlight";

  return (
    <button
      onClick={onClick}
      className="relative flex flex-col items-start justify-between p-4 rounded-md transition-all duration-200 text-left w-full no-default-hover-elevate no-default-active-elevate group"
      style={{
        background: isHighlight
          ? "rgba(30, 30, 35, 0.92)"
          : "rgba(240, 240, 244, 0.75)",
        backdropFilter: "blur(16px)",
        border: isHighlight
          ? "1px solid rgba(255,255,255,0.1)"
          : "1px solid rgba(255,255,255,0.5)",
        boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
        minHeight: "100px",
      }}
      data-testid={`tile-${label.toLowerCase().replace(/\s+/g, "-")}`}
    >
      {badge && (
        <span className="absolute top-2 right-2">{badge}</span>
      )}
      <div
        style={{ color: isHighlight ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.5)" }}
        className="mb-2"
      >
        {icon}
      </div>
      <div>
        <span
          className="text-xs font-bold tracking-wider uppercase block"
          style={{
            color: isHighlight ? "#ef4444" : "#1a1a1a",
            letterSpacing: "0.04em",
          }}
        >
          {label}
        </span>
        {sublabel && (
          <span
            className="text-[10px] block mt-0.5"
            style={{ color: isHighlight ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.4)" }}
          >
            {sublabel}
          </span>
        )}
      </div>
    </button>
  );
}

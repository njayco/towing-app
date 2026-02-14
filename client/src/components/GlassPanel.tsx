import { type ReactNode } from "react";

interface GlassPanelProps {
  children: ReactNode;
  className?: string;
  title?: string;
}

export default function GlassPanel({ children, className = "", title }: GlassPanelProps) {
  return (
    <div
      className={`relative z-10 ${className}`}
      style={{
        background: "rgba(245, 245, 248, 0.88)",
        backdropFilter: "blur(32px) saturate(180%)",
        WebkitBackdropFilter: "blur(32px) saturate(180%)",
        borderRadius: "12px",
        border: "1px solid rgba(255,255,255,0.6)",
        boxShadow: "0 8px 32px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.8)",
      }}
    >
      {title && (
        <h2
          className="text-lg font-bold tracking-wider uppercase px-5 pt-5 pb-2"
          style={{ color: "#1a1a1a", letterSpacing: "0.05em" }}
          data-testid={`panel-title-${title.toLowerCase().replace(/\s+/g, "-")}`}
        >
          {title}
        </h2>
      )}
      <div className="px-5 pb-5">{children}</div>
    </div>
  );
}

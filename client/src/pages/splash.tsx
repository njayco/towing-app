import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import logoImage from "@assets/0587C5B8-0C6E-418B-B004-0453789ECCD9_1771084348723.png";

export default function Splash() {
  const [, navigate] = useLocation();
  const [progress, setProgress] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [showButton, setShowButton] = useState(false);

  useEffect(() => {
    const duration = 2800;
    const interval = 30;
    const steps = duration / interval;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      const eased = 1 - Math.pow(1 - step / steps, 3);
      const value = Math.min(Math.round(eased * 100), 100);
      setProgress(value);

      if (step >= steps) {
        clearInterval(timer);
        setLoaded(true);
        setTimeout(() => setShowButton(true), 400);
      }
    }, interval);

    return () => clearInterval(timer);
  }, []);

  const handleEnter = () => {
    sessionStorage.setItem("entered", "1");
    navigate("/home");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden"
      style={{
        background: "linear-gradient(180deg, #ffffff 0%, #f0f0f3 40%, #e4e4e8 70%, #d8d8de 100%)",
      }}
      data-testid="splash-screen"
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(circle at 50% 35%, rgba(220,38,38,0.04) 0%, transparent 55%)",
        }}
      />

      <div
        className="relative flex flex-col items-center"
        style={{
          animation: "fadeInLogo 1s ease-out forwards",
        }}
      >
        <div
          className="relative"
          style={{
            width: "240px",
            height: "240px",
            filter: "drop-shadow(0 8px 24px rgba(0,0,0,0.12)) drop-shadow(0 2px 8px rgba(0,0,0,0.08))",
          }}
        >
          <img
            src={logoImage}
            alt="Frankie's Elite Transport"
            className="w-full h-full object-contain"
            data-testid="splash-logo"
          />
        </div>
      </div>

      <div className="mt-10 w-64 flex flex-col items-center gap-3">
        <div
          className="w-full h-1 rounded-full overflow-hidden"
          style={{
            background: "rgba(0,0,0,0.08)",
            boxShadow: "inset 0 1px 2px rgba(0,0,0,0.06)",
          }}
          data-testid="loading-bar-track"
        >
          <div
            className="h-full rounded-full transition-all duration-100 ease-out"
            style={{
              width: `${progress}%`,
              background: "linear-gradient(90deg, #b91c1c 0%, #dc2626 50%, #ef4444 100%)",
              boxShadow: progress > 0 ? "0 0 8px rgba(220,38,38,0.4)" : "none",
            }}
            data-testid="loading-bar-fill"
          />
        </div>

        <span
          className="text-[11px] font-mono tracking-[0.3em] uppercase"
          style={{
            color: loaded ? "rgba(0,0,0,0.5)" : "rgba(0,0,0,0.3)",
            transition: "color 0.3s ease",
          }}
          data-testid="loading-text"
        >
          {loaded ? "READY" : `LOADING ${progress}%`}
        </span>
      </div>

      <div
        className="mt-8"
        style={{
          opacity: showButton ? 1 : 0,
          transform: showButton ? "translateY(0)" : "translateY(12px)",
          transition: "opacity 0.6s ease, transform 0.6s ease",
          pointerEvents: showButton ? "auto" : "none",
        }}
      >
        <Button
          variant="outline"
          onClick={handleEnter}
          className="px-12 py-3.5 text-sm font-bold tracking-[0.25em] uppercase border-black/10 text-neutral-800 bg-white/60 backdrop-blur-[20px]"
          style={{
            boxShadow: "0 2px 16px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.8)",
          }}
          data-testid="button-enter-site"
        >
          ENTER SITE
        </Button>
      </div>

      <style>{`
        @keyframes fadeInLogo {
          0% { opacity: 0; transform: scale(0.85); }
          100% { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
}

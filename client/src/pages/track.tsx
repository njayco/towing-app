import { useState } from "react";
import { useLocation, useRoute } from "wouter";
import { useQuery } from "@tanstack/react-query";
import GlassPanel from "@/components/GlassPanel";
import StatusChip from "@/components/StatusChip";
import MapCanvas from "@/components/MapCanvas";
import { Share2, Loader2, Search } from "lucide-react";
import type { Job, DriverLocation, JobStatus } from "@shared/schema";
import { STATUS_FLOW } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

function TrackEntry() {
  const [, navigate] = useLocation();
  const [jobId, setJobId] = useState("");
  const [token, setToken] = useState("");
  const [trackingLink, setTrackingLink] = useState("");

  const handleSubmit = () => {
    if (trackingLink) {
      try {
        const url = new URL(trackingLink);
        const pathParts = url.pathname.split("/");
        const id = pathParts[pathParts.length - 1];
        const t = url.searchParams.get("t") || "";
        navigate(`/track/${id}?t=${t}`);
      } catch {
        navigate(trackingLink);
      }
      return;
    }
    if (jobId && token) {
      navigate(`/track/${jobId}?t=${token}`);
    }
  };

  const inputClass =
    "w-full px-3 py-2.5 rounded-md text-sm bg-white/80 border border-gray-200/80 outline-none focus:border-gray-400 transition-colors placeholder:text-gray-400";

  return (
    <div className="w-full max-w-md p-4 pb-24">
      <GlassPanel title="TRACK">
        <div className="flex flex-col gap-3">
          <input
            type="text"
            placeholder="Job ID"
            value={jobId}
            onChange={(e) => setJobId(e.target.value)}
            className={inputClass}
            data-testid="input-track-job-id"
          />
          <input
            type="text"
            placeholder="Tracking Token"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            className={inputClass}
            data-testid="input-track-token"
          />

          <div className="flex items-center gap-2 my-1">
            <div className="flex-1 h-px bg-gray-300" />
            <span className="text-[10px] text-gray-400 font-medium">OR</span>
            <div className="flex-1 h-px bg-gray-300" />
          </div>

          <input
            type="text"
            placeholder="Paste tracking link"
            value={trackingLink}
            onChange={(e) => setTrackingLink(e.target.value)}
            className={inputClass}
            data-testid="input-tracking-link"
          />

          <button
            onClick={handleSubmit}
            disabled={!((jobId && token) || trackingLink)}
            className="w-full py-3 rounded-md text-white font-bold text-sm tracking-wider uppercase transition-all duration-200 disabled:opacity-40 flex items-center justify-center gap-2 no-default-hover-elevate no-default-active-elevate"
            style={{ background: "#dc2626" }}
            data-testid="button-track-submit"
          >
            <Search size={16} />
            TRACK
          </button>
        </div>
      </GlassPanel>
    </div>
  );
}

interface EtaData {
  etaMinutes: number | null;
  distance: number | null;
}

function LiveTracker({ jobId, token }: { jobId: string; token: string }) {
  const { toast } = useToast();

  const { data: job, isLoading } = useQuery<Job>({
    queryKey: [`/api/jobs/${jobId}?t=${token}`],
    refetchInterval: 4000,
  });

  const isEnRoute = job?.status === "en_route" || job?.status === "arrived";

  const { data: driverLoc } = useQuery<DriverLocation | null>({
    queryKey: [`/api/driver/location/frank`],
    refetchInterval: isEnRoute ? 3000 : false,
    enabled: isEnRoute,
  });

  const { data: etaData } = useQuery<EtaData>({
    queryKey: [`/api/jobs/${jobId}/eta?t=${token}`],
    refetchInterval: job?.status === "en_route" ? 60000 : false,
    enabled: job?.status === "en_route" || job?.status === "arrived",
  });

  const shareLink = () => {
    const url = `${window.location.origin}/track/${jobId}?t=${token}`;
    navigator.clipboard.writeText(url).then(() => {
      toast({ title: "Link copied!", description: "Share this link to track the request." });
    });
  };

  if (isLoading) {
    return (
      <div className="w-full max-w-md p-4 pb-24">
        <GlassPanel>
          <div className="flex items-center justify-center py-12">
            <Loader2 size={24} className="animate-spin text-gray-400" />
          </div>
        </GlassPanel>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="w-full max-w-md p-4 pb-24">
        <GlassPanel title="TRACKING">
          <p className="text-sm text-gray-500">Job not found or invalid token.</p>
        </GlassPanel>
      </div>
    );
  }

  const currentIdx = STATUS_FLOW.indexOf(job.status as JobStatus);

  let etaMinutes: number | null = null;
  if (job.status === "arrived") {
    etaMinutes = 0;
  } else if (job.status === "en_route" && etaData?.etaMinutes != null) {
    etaMinutes = etaData.etaMinutes;
  }

  const mapMarkers = [];
  if (job.pickupLat && job.pickupLng) {
    mapMarkers.push({
      id: "customer",
      lat: job.pickupLat,
      lng: job.pickupLng,
      label: "CUSTOMER",
      color: "#dc2626",
    });
  }
  if (driverLoc && isEnRoute) {
    mapMarkers.push({
      id: "frank",
      lat: driverLoc.lat,
      lng: driverLoc.lng,
      label: "FRANK",
      color: "#3b82f6",
    });
  }

  return (
    <>
      {mapMarkers.length > 0 && (
        <div className="fixed inset-0 z-0">
          <MapCanvas markers={mapMarkers} />
        </div>
      )}
      <div className="w-full max-w-md p-4 pb-24 relative z-10">
        <GlassPanel title="LIVE TRACKING">
          <div className="flex flex-col gap-4">
            <StatusChip status={job.status as JobStatus} />

            {etaMinutes !== null && (
              <div>
                <span className="text-[10px] text-gray-500 font-bold tracking-wider uppercase block">ETA</span>
                <span className="text-4xl font-bold text-gray-900" data-testid="text-eta">
                  {etaMinutes} MIN
                </span>
                {etaData?.distance != null && job.status === "en_route" && (
                  <span className="text-xs text-gray-400 ml-2" data-testid="text-distance">
                    ({etaData.distance} km away)
                  </span>
                )}
              </div>
            )}

            <div className="flex flex-col gap-0">
              {STATUS_FLOW.map((s, i) => {
                const isActive = i === currentIdx;
                const isDone = i < currentIdx;
                return (
                  <div key={s} className="flex items-center gap-3 py-1.5">
                    <div
                      className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                      style={{
                        background: isActive
                          ? "#3b82f6"
                          : isDone
                          ? "#94a3b8"
                          : "#e2e8f0",
                        boxShadow: isActive ? "0 0 0 4px rgba(59,130,246,0.2)" : "none",
                      }}
                    />
                    <span
                      className="text-xs capitalize"
                      style={{
                        fontWeight: isActive ? 700 : 400,
                        color: isActive ? "#1e40af" : isDone ? "#64748b" : "#cbd5e1",
                      }}
                    >
                      {s.replace("_", " ")}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-200/60 flex-wrap">
              <div>
                <span className="text-[10px] text-gray-500 block">
                  Order #{job.id.slice(0, 8).toUpperCase()}
                </span>
                <span className="text-xs text-gray-700 capitalize">
                  {job.serviceType.replace("_", " ")}
                </span>
              </div>
              <button
                onClick={shareLink}
                className="flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold transition-all no-default-hover-elevate no-default-active-elevate"
                style={{
                  background: "rgba(0,0,0,0.06)",
                  border: "1px solid rgba(0,0,0,0.08)",
                }}
                data-testid="button-share-link"
              >
                <Share2 size={12} />
                SHARE LINK
              </button>
            </div>
          </div>
        </GlassPanel>
      </div>
    </>
  );
}

export default function TrackPage() {
  const [matchJob, paramsJob] = useRoute("/track/:jobId");

  if (matchJob && paramsJob?.jobId) {
    const searchParams = new URLSearchParams(window.location.search);
    const token = searchParams.get("t") || "";
    return <LiveTracker jobId={paramsJob.jobId} token={token} />;
  }

  return <TrackEntry />;
}

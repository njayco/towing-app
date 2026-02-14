import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRoute, useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import GlassPanel from "@/components/GlassPanel";
import StatusChip from "@/components/StatusChip";
import { Loader2, MapPin, FileText, ChevronLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Job, JobStatus } from "@shared/schema";

function FrankPasscodeGate({ onAuth }: { onAuth: () => void }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const { toast } = useToast();

  const authMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/frank/auth", { passcode: code });
      return res.json();
    },
    onSuccess: () => {
      onAuth();
    },
    onError: () => {
      setError("Invalid passcode");
      toast({ title: "Access denied", description: "Invalid passcode.", variant: "destructive" });
    },
  });

  return (
    <div className="w-full max-w-md p-4 pb-24 flex items-center justify-center min-h-[60vh]">
      <GlassPanel className="w-full">
        <div className="flex flex-col items-center gap-4 py-4">
          <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: "rgba(220,38,38,0.1)" }}>
            <FileText size={28} className="text-red-600" />
          </div>
          <h2 className="text-xl font-bold tracking-wider uppercase text-gray-900">FRANK ACCESS</h2>
          <div className="w-full">
            <label className="text-[10px] font-bold text-gray-500 tracking-wider uppercase block mb-1.5">
              Passcode
            </label>
            <div className="flex gap-2">
              <input
                type="password"
                value={code}
                onChange={(e) => { setCode(e.target.value); setError(""); }}
                placeholder="Enter passcode"
                className="flex-1 px-3 py-2.5 rounded-md text-sm bg-white/80 border border-gray-200/80 outline-none focus:border-gray-400"
                data-testid="input-frank-passcode"
              />
              <button
                onClick={() => authMutation.mutate()}
                disabled={!code || authMutation.isPending}
                className="px-5 py-2.5 rounded-md text-white font-bold text-sm tracking-wider uppercase no-default-hover-elevate no-default-active-elevate disabled:opacity-50"
                style={{ background: "#dc2626" }}
                data-testid="button-frank-enter"
              >
                {authMutation.isPending ? <Loader2 size={16} className="animate-spin" /> : "ENTER"}
              </button>
            </div>
            {error && <span className="text-xs text-red-500 mt-1 block">{error}</span>}
          </div>
        </div>
      </GlassPanel>
    </div>
  );
}

function JobDetail({ job, onBack }: { job: Job; onBack: () => void }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [sharingLocation, setSharingLocation] = useState(false);

  const statusMutation = useMutation({
    mutationFn: async (newStatus: string) => {
      await apiRequest("POST", `/api/frank/jobs/${job.id}/status`, { status: newStatus });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/frank/jobs"] });
      onBack();
      toast({ title: "Status updated" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const toggleLocation = () => {
    if (!sharingLocation) {
      setSharingLocation(true);
      const interval = setInterval(() => {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            apiRequest("POST", "/api/driver/location", {
              driverId: "frank",
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
            }).catch(() => {});
          },
          () => {},
          { enableHighAccuracy: true }
        );
      }, 5000);
      (window as any).__locationInterval = interval;
    } else {
      setSharingLocation(false);
      clearInterval((window as any).__locationInterval);
    }
  };

  const actions: { label: string; status: string; style: "fill" | "outline" | "dark" }[] = [
    { label: "ACCEPT", status: "accepted", style: "fill" },
    { label: "MARK EN ROUTE", status: "en_route", style: "outline" },
    { label: "MARK ARRIVED", status: "arrived", style: "outline" },
    { label: "COMPLETE", status: "completed", style: "outline" },
    { label: "CANCEL", status: "canceled", style: "dark" },
  ];

  const btnStyle = (s: "fill" | "outline" | "dark") => {
    if (s === "fill") return { background: "#dc2626", color: "white", border: "none" };
    if (s === "dark") return { background: "#1a1a1a", color: "white", border: "none" };
    return { background: "white", color: "#dc2626", border: "2px solid #dc2626" };
  };

  return (
    <div className="w-full max-w-md p-4 pb-24">
      <GlassPanel>
        <div className="flex flex-col gap-3">
          <button
            onClick={onBack}
            className="flex items-center gap-1 text-xs text-gray-500 no-default-hover-elevate no-default-active-elevate mb-1"
            data-testid="button-back-jobs"
          >
            <ChevronLeft size={14} /> Back to jobs
          </button>

          <h2 className="text-lg font-bold tracking-wider uppercase text-gray-900">JOB DETAIL</h2>

          <div className="flex flex-col gap-2">
            <div className="flex flex-col gap-1.5 text-sm">
              <div className="flex gap-2">
                <span className="font-semibold text-gray-500 w-20">Customer:</span>
                <span className="font-semibold text-gray-900">{job.customerName}</span>
              </div>
              <div className="flex gap-2">
                <span className="font-semibold text-gray-500 w-20">Phone:</span>
                <span className="text-gray-800">{job.customerPhone}</span>
              </div>
              <div className="flex gap-2">
                <span className="font-semibold text-gray-500 w-20">Service:</span>
                <span className="text-gray-800 capitalize">{job.serviceType.replace("_", " ")}</span>
              </div>
              {job.notes && (
                <div className="flex gap-2">
                  <span className="font-semibold text-gray-500 w-20">Notes:</span>
                  <span className="text-gray-700 text-xs">{job.notes}</span>
                </div>
              )}
              <div className="flex gap-2">
                <span className="font-semibold text-gray-500 w-20">Price:</span>
                <span className="text-gray-900 font-bold">${(job.priceCents / 100).toFixed(2)}</span>
              </div>
            </div>

            <div className="flex items-center justify-between mt-1">
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500">Status:</span>
                <StatusChip status={job.status as JobStatus} />
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <span className="text-[9px] font-bold text-gray-500 uppercase tracking-wider">
                  LIVE LOC
                </span>
                <button
                  onClick={toggleLocation}
                  className={`relative w-10 h-5 rounded-full transition-colors no-default-hover-elevate no-default-active-elevate ${sharingLocation ? "bg-red-500" : "bg-gray-300"}`}
                  data-testid="toggle-share-location"
                >
                  <span
                    className="absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform"
                    style={{ left: sharingLocation ? "22px" : "2px" }}
                  />
                </button>
              </label>
            </div>
            {sharingLocation && (
              <span className="text-[9px] text-gray-400 text-right">Updates every 5s</span>
            )}
          </div>

          <div className="flex flex-col gap-2 mt-2">
            {actions.map((a) => (
              <button
                key={a.status}
                onClick={() => statusMutation.mutate(a.status)}
                disabled={statusMutation.isPending}
                className="w-full py-2.5 rounded-md font-bold text-sm tracking-wider uppercase transition-all no-default-hover-elevate no-default-active-elevate"
                style={btnStyle(a.style)}
                data-testid={`button-${a.status}`}
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>
      </GlassPanel>
    </div>
  );
}

function FrankDashboard() {
  const [activeTab, setActiveTab] = useState<"open" | "accepted" | "in_progress" | "completed">("open");
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  const { data: jobs, isLoading } = useQuery<Job[]>({
    queryKey: [`/api/frank/jobs?status=${activeTab}`],
    refetchInterval: 5000,
  });

  if (selectedJob) {
    return <JobDetail job={selectedJob} onBack={() => setSelectedJob(null)} />;
  }

  const tabs = ["open", "accepted", "in_progress", "completed"] as const;

  return (
    <div className="w-full max-w-md p-4 pb-24">
      <GlassPanel>
        <h2 className="text-lg font-bold tracking-wider uppercase text-gray-900 mb-3">
          DISPATCH DASHBOARD
        </h2>

        <div className="flex gap-4 mb-4 border-b border-gray-200/60 pb-2">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className="text-xs font-bold tracking-wider uppercase pb-1 transition-colors no-default-hover-elevate no-default-active-elevate relative"
              style={{
                color: activeTab === tab ? "#dc2626" : "#9ca3af",
              }}
              data-testid={`tab-${tab}`}
            >
              {tab === "in_progress" ? "IN PROGRESS" : tab}
              {activeTab === tab && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-red-500 rounded-full" />
              )}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 size={20} className="animate-spin text-gray-400" />
          </div>
        ) : !jobs?.length ? (
          <p className="text-sm text-gray-400 text-center py-8">No {activeTab} jobs</p>
        ) : (
          <div className="flex flex-col gap-2 max-h-[50vh] overflow-y-auto">
            {jobs.map((job) => (
              <div
                key={job.id}
                className="flex items-center justify-between p-3 rounded-md"
                style={{
                  background: "rgba(255,255,255,0.6)",
                  border: "1px solid rgba(0,0,0,0.06)",
                }}
                data-testid={`job-card-${job.id}`}
              >
                <div className="flex items-start gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-500 mt-1.5 flex-shrink-0" />
                  <div>
                    <span className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                      {job.serviceType.replace("_", " ")} + ${(job.priceCents / 100).toFixed(0)}
                    </span>
                    <div className="text-[10px] text-gray-500 mt-0.5">
                      {new Date(job.createdAt).toLocaleString(undefined, { hour: "numeric", minute: "2-digit" })}
                    </div>
                    <div className="text-[10px] text-gray-400 flex items-center gap-1">
                      <MapPin size={8} />
                      {job.pickupAddress.slice(0, 30)}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedJob(job)}
                  className="text-xs font-bold text-red-500 tracking-wider no-default-hover-elevate no-default-active-elevate"
                  data-testid={`button-view-job-${job.id}`}
                >
                  VIEW
                </button>
              </div>
            ))}
          </div>
        )}
      </GlassPanel>
    </div>
  );
}

function CustomerProfile() {
  const [, navigate] = useLocation();

  return (
    <div className="w-full max-w-md p-4 pb-24">
      <GlassPanel title="PROFILE">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3 pb-3 border-b border-gray-200/40">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg"
              style={{ background: "#dc2626" }}
            >
              C
            </div>
            <div>
              <span className="text-sm font-semibold text-gray-900 block">Customer</span>
              <span className="text-[10px] text-gray-400">Manage your profile</span>
            </div>
          </div>

          <div className="text-sm text-gray-500 text-center py-4">
            Recent jobs and receipts will appear here.
          </div>

          <button
            onClick={() => navigate("/profile/frank")}
            className="w-full py-2.5 rounded-md text-xs font-bold tracking-wider uppercase transition-all no-default-hover-elevate no-default-active-elevate"
            style={{
              background: "rgba(0,0,0,0.04)",
              border: "1px solid rgba(0,0,0,0.08)",
              color: "#64748b",
            }}
            data-testid="button-frank-access"
          >
            Frank Admin Access
          </button>
        </div>
      </GlassPanel>
    </div>
  );
}

export default function ProfilePage() {
  const [matchFrank] = useRoute("/profile/frank");
  const [authed, setAuthed] = useState(false);

  if (matchFrank) {
    if (!authed) {
      return <FrankPasscodeGate onAuth={() => setAuthed(true)} />;
    }
    return <FrankDashboard />;
  }

  return <CustomerProfile />;
}

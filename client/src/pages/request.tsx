import { useState, useCallback } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { SERVICE_TYPES } from "@shared/schema";
import GlassPanel from "@/components/GlassPanel";
import { Loader2, Navigation, Lock, ChevronDown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Step = "form" | "review";

export default function RequestPage() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [step, setStep] = useState<Step>("form");
  const [form, setForm] = useState({
    serviceType: "",
    vehicleType: "",
    customerName: "",
    customerPhone: "",
    pickupAddress: "",
    pickupLat: null as number | null,
    pickupLng: null as number | null,
    destAddress: "",
    destLat: null as number | null,
    destLng: null as number | null,
    notes: "",
  });
  const [geoLoading, setGeoLoading] = useState(false);

  const selectedService = SERVICE_TYPES.find((s) => s.value === form.serviceType);
  const priceCents = selectedService?.price || 0;

  const createJobMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/jobs", {
        serviceType: form.serviceType,
        vehicleType: form.vehicleType || null,
        customerName: form.customerName,
        customerPhone: form.customerPhone,
        pickupAddress: form.pickupAddress,
        pickupLat: form.pickupLat,
        pickupLng: form.pickupLng,
        destAddress: form.destAddress || null,
        destLat: form.destLat,
        destLng: form.destLng,
        notes: form.notes || null,
        priceCents,
      });
      return res.json();
    },
    onSuccess: (data) => {
      toast({ title: "Request submitted!", description: "Your request has been placed." });
      navigate(`/track/${data.id}?t=${data.trackingToken}`);
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const useMyLocation = useCallback(() => {
    if (!navigator.geolocation) return;
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        try {
          const res = await fetch(`/api/geocode/reverse?lat=${lat}&lng=${lng}`);
          const data = await res.json();
          setForm((f) => ({
            ...f,
            pickupAddress: data.address || `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
            pickupLat: lat,
            pickupLng: lng,
          }));
        } catch {
          setForm((f) => ({
            ...f,
            pickupAddress: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
            pickupLat: lat,
            pickupLng: lng,
          }));
        }
        setGeoLoading(false);
      },
      () => {
        setGeoLoading(false);
        toast({ title: "Location unavailable", description: "Please enter address manually.", variant: "destructive" });
      }
    );
  }, [toast]);

  const canProceed =
    form.serviceType && form.customerName && form.customerPhone && form.pickupAddress;

  const inputClass =
    "w-full px-3 py-2.5 rounded-md text-sm bg-white/80 border border-gray-200/80 outline-none focus:border-gray-400 transition-colors placeholder:text-gray-400";

  if (step === "review") {
    return (
      <div className="w-full max-w-md p-4 pb-24">
        <GlassPanel title="REVIEW & PAY">
          <div className="flex flex-col gap-3">
            <div className="rounded-md bg-white/60 p-3 border-l-3 border-l-red-500">
              <span className="text-[10px] font-bold text-red-600 tracking-wider uppercase block">SERVICE</span>
              <span className="text-sm font-semibold text-gray-900">{selectedService?.label}</span>
            </div>

            <div className="rounded-md bg-white/60 p-3 border-l-3 border-l-red-500">
              <span className="text-[10px] font-bold text-red-600 tracking-wider uppercase block">PICKUP</span>
              <span className="text-sm text-gray-800">{form.pickupAddress}</span>
            </div>

            <div className="rounded-md bg-white/60 p-3 border-l-3 border-l-red-500">
              <span className="text-[10px] font-bold text-red-600 tracking-wider uppercase block">DESTINATION</span>
              <span className="text-sm text-gray-500">{form.destAddress || "Optional - No selection"}</span>
            </div>

            <div className="rounded-md bg-white/60 p-3 border-l-3 border-l-red-500">
              <span className="text-[10px] font-bold text-red-600 tracking-wider uppercase block">TOTAL</span>
              <span className="text-xl font-bold text-gray-900">${(priceCents / 100).toFixed(2)}</span>
            </div>

            <button
              onClick={() => createJobMutation.mutate()}
              disabled={createJobMutation.isPending}
              className="w-full py-3.5 rounded-md text-white font-bold text-sm tracking-wider uppercase transition-all duration-200 flex items-center justify-center gap-2 no-default-hover-elevate no-default-active-elevate"
              style={{ background: "#dc2626" }}
              data-testid="button-pay-confirm"
            >
              {createJobMutation.isPending ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <>PAY & CONFIRM</>
              )}
            </button>

            <div className="flex items-center justify-center gap-1.5 text-gray-400">
              <Lock size={12} />
              <span className="text-[10px]">Secure checkout</span>
            </div>

            <button
              onClick={() => setStep("form")}
              className="text-xs text-gray-500 underline text-center no-default-hover-elevate no-default-active-elevate"
              data-testid="button-back-to-form"
            >
              Back to form
            </button>
          </div>
        </GlassPanel>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md p-4 pb-24">
      <GlassPanel title="REQUEST HELP">
        <div className="flex flex-col gap-3">
          <div>
            <label className="text-[10px] font-bold text-gray-500 tracking-wider uppercase block mb-1">
              Service Type
            </label>
            <div className="relative">
              <select
                value={form.serviceType}
                onChange={(e) => setForm({ ...form, serviceType: e.target.value })}
                className={`${inputClass} appearance-none cursor-pointer pr-8`}
                data-testid="select-service-type"
              >
                <option value="">Select Service</option>
                {SERVICE_TYPES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label} - ${(s.price / 100).toFixed(0)}
                  </option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
          </div>

          <input
            type="text"
            placeholder="Vehicle Type"
            value={form.vehicleType}
            onChange={(e) => setForm({ ...form, vehicleType: e.target.value })}
            className={inputClass}
            data-testid="input-vehicle-type"
          />

          <input
            type="text"
            placeholder="Name"
            value={form.customerName}
            onChange={(e) => setForm({ ...form, customerName: e.target.value })}
            className={inputClass}
            data-testid="input-name"
          />

          <input
            type="tel"
            placeholder="Phone"
            value={form.customerPhone}
            onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
            className={inputClass}
            data-testid="input-phone"
          />

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[10px] font-bold text-gray-500 tracking-wider uppercase flex items-center gap-1">
                <Navigation size={10} /> Pickup
              </label>
              <button
                onClick={useMyLocation}
                disabled={geoLoading}
                className="text-[10px] font-semibold text-red-600 no-default-hover-elevate no-default-active-elevate"
                data-testid="button-use-location"
              >
                {geoLoading ? "Locating..." : "Use my location"}
              </button>
            </div>
            <input
              type="text"
              placeholder="Pickup Address"
              value={form.pickupAddress}
              onChange={(e) => setForm({ ...form, pickupAddress: e.target.value })}
              className={inputClass}
              data-testid="input-pickup-address"
            />
          </div>

          <input
            type="text"
            placeholder="Destination (optional)"
            value={form.destAddress}
            onChange={(e) => setForm({ ...form, destAddress: e.target.value })}
            className={inputClass}
            data-testid="input-dest-address"
          />

          <details className="group">
            <summary className="text-[11px] font-semibold text-gray-500 cursor-pointer list-none">
              Notes (optional)
            </summary>
            <textarea
              placeholder="Additional notes..."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className={`${inputClass} mt-2 resize-none`}
              rows={3}
              data-testid="input-notes"
            />
          </details>

          <button
            onClick={() => setStep("review")}
            disabled={!canProceed}
            className="w-full py-3 rounded-md text-white font-bold text-sm tracking-wider uppercase transition-all duration-200 disabled:opacity-40 no-default-hover-elevate no-default-active-elevate"
            style={{ background: canProceed ? "#dc2626" : "#9ca3af" }}
            data-testid="button-continue"
          >
            CONTINUE
          </button>
        </div>
      </GlassPanel>
    </div>
  );
}

import type { JobStatus } from "@shared/schema";

const statusConfig: Record<JobStatus, { bg: string; text: string; label: string }> = {
  pending: { bg: "#fef3c7", text: "#92400e", label: "PENDING" },
  open: { bg: "#dbeafe", text: "#1e40af", label: "OPEN" },
  accepted: { bg: "#e0e7ff", text: "#3730a3", label: "ACCEPTED" },
  en_route: { bg: "#dcfce7", text: "#166534", label: "EN ROUTE" },
  arrived: { bg: "#fce7f3", text: "#9d174d", label: "ARRIVED" },
  completed: { bg: "#d1fae5", text: "#065f46", label: "COMPLETED" },
  canceled: { bg: "#fee2e2", text: "#991b1b", label: "CANCELED" },
};

export default function StatusChip({ status }: { status: JobStatus }) {
  const config = statusConfig[status] || statusConfig.pending;
  return (
    <span
      className="inline-flex items-center px-2.5 py-0.5 rounded-sm text-[10px] font-bold tracking-wider uppercase"
      style={{ background: config.bg, color: config.text }}
      data-testid={`status-chip-${status}`}
    >
      {config.label}
    </span>
  );
}

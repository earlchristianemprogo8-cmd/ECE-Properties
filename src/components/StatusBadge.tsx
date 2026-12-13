interface StatusBadgeProps {
  status: string;
  size?: "sm" | "md";
}

const statusMap: Record<string, { cls: string; dot: string }> = {
  Pending:     { cls: "status-pending",     dot: "#F59E0B" },
  Confirmed:   { cls: "status-confirmed",   dot: "#059669" },
  Downpayment: { cls: "status-downpayment", dot: "#3B82F6" },
  Amortization:{ cls: "status-amortization",dot: "#8B5CF6" },
  "Fully Paid":{ cls: "status-paid",        dot: "#10B981" },
  Cancelled:   { cls: "status-cancelled",   dot: "#EF4444" },
  Available:   { cls: "status-confirmed",   dot: "#059669" },
  Reserved:    { cls: "status-pending",     dot: "#F59E0B" },
  Sold:        { cls: "status-cancelled",   dot: "#EF4444" },
  Active:      { cls: "status-confirmed",   dot: "#059669" },
  Inactive:    { cls: "status-cancelled",   dot: "#EF4444" },
};

export default function StatusBadge({ status, size = "md" }: StatusBadgeProps) {
  const s = statusMap[status] ?? { cls: "status-pending", dot: "#F59E0B" };
  return (
    <span className={`status-badge ${s.cls} ${size === "sm" ? "text-[10px] px-2 py-0.5" : ""}`}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: s.dot, display: "inline-block", flexShrink: 0 }} />
      {status}
    </span>
  );
}

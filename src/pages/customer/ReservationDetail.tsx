import { useState } from "react";
import { useParams, Link } from "react-router";
import { RESERVATIONS, formatPeso } from "../../data/mockData";
import StatusBadge from "../../components/StatusBadge";
import Breadcrumb from "../../components/Breadcrumb";
import Modal from "../../components/Modal";

const CANCEL_REASONS = ["Change of Mind", "Found Better Option", "Financial Reasons", "Other"];

export default function ReservationDetail() {
  const { id } = useParams();
  const res = RESERVATIONS.find((r) => r.id === id);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelLoading, setCancelLoading] = useState(false);
  const [cancelled, setCancelled] = useState(false);

  if (!res) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-20 text-center">
        <h2 className="font-display text-2xl font-bold mb-2">Reservation Not Found</h2>
        <Link to="/reservations" className="text-[var(--primary)] hover:underline text-sm">← Back to Reservations</Link>
      </div>
    );
  }

  const isCancelled = cancelled || res.status === "Cancelled";

  const handleCancel = async () => {
    if (!cancelReason) return;
    setCancelLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    setCancelLoading(false);
    setCancelled(true);
    setCancelOpen(false);
  };

  const PAYMENT_HISTORY = [
    { date: res.dateReserved, type: "Reservation Fee", amount: 50_000, status: "Paid" },
    ...(res.amountPaid > 50_000 ? [{ date: "2024-04-15", type: "Down Payment (1st)", amount: res.amountPaid - 50_000, status: "Paid" }] : []),
  ];

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <div className="mb-5">
        <Breadcrumb crumbs={[
          { label: "Dashboard", to: "/dashboard" },
          { label: "My Reservations", to: "/reservations" },
          { label: res.reservationId },
        ]} />
      </div>

      <div className="flex items-start justify-between mb-6 flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-display text-2xl font-bold">{res.reservationId}</h1>
            <StatusBadge status={isCancelled ? "Cancelled" : res.status} />
          </div>
          <p className="text-[var(--muted-foreground)] text-sm mt-1">Reserved on {res.dateReserved} · Agent: {res.agent}</p>
        </div>
        {!isCancelled && (
          <button onClick={() => setCancelOpen(true)} className="px-4 py-2 border border-red-200 text-red-600 text-sm font-medium rounded-lg hover:bg-red-50 transition-colors">
            Cancel Reservation
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Property info */}
        <div className="lg:col-span-2 space-y-5">
          <div className={`bg-white border border-[var(--border)] rounded-xl overflow-hidden ${isCancelled ? "opacity-70" : ""}`}>
            <div className="flex gap-4 p-5">
              <div className="w-28 h-20 rounded-lg overflow-hidden bg-[var(--muted)] flex-shrink-0">
                <img src={res.propertyImage} alt={res.propertyName} className="w-full h-full object-cover" />
              </div>
              <div>
                <p className="text-xs text-[var(--muted-foreground)]">{res.propertyProject}</p>
                <h2 className="font-display font-semibold text-lg">{res.propertyName}</h2>
                <p className="text-xs text-[var(--muted-foreground)] mt-0.5">{res.propertyCode}</p>
                <Link to={`/properties/${res.propertyId}`} className="text-xs text-[var(--primary)] hover:underline mt-1 inline-block">View Property →</Link>
              </div>
            </div>
          </div>

          {/* Payment summary */}
          <div className="bg-white border border-[var(--border)] rounded-xl p-5">
            <h3 className="font-display font-semibold mb-4">Payment Summary</h3>
            <div className="grid grid-cols-3 gap-4 mb-4">
              {[
                { label: "Total Price", value: formatPeso(res.totalPrice), color: "var(--foreground)" },
                { label: "Amount Paid", value: formatPeso(res.amountPaid), color: "#059669" },
                { label: "Balance", value: formatPeso(res.balance), color: "var(--primary)" },
              ].map((item) => (
                <div key={item.label} className="text-center bg-[var(--secondary)] rounded-lg p-3">
                  <p className="text-xs text-[var(--muted-foreground)] font-medium">{item.label}</p>
                  <p className="font-display font-bold text-sm mt-1" style={{ color: item.color }}>{item.value}</p>
                </div>
              ))}
            </div>
            {/* Progress bar */}
            <div className="bg-[var(--muted)] rounded-full h-2 overflow-hidden">
              <div className="h-full bg-[var(--primary)] rounded-full transition-all" style={{ width: `${Math.min((res.amountPaid / res.totalPrice) * 100, 100)}%` }} />
            </div>
            <p className="text-xs text-[var(--muted-foreground)] mt-1.5 text-right">{((res.amountPaid / res.totalPrice) * 100).toFixed(1)}% paid</p>
          </div>

          {/* Payment history */}
          <div className="bg-white border border-[var(--border)] rounded-xl p-5">
            <h3 className="font-display font-semibold mb-4">Payment History</h3>
            {PAYMENT_HISTORY.length > 0 ? (
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs text-[var(--muted-foreground)] border-b border-[var(--border)]">
                    <th className="text-left py-2">Date</th>
                    <th className="text-left py-2">Type</th>
                    <th className="text-right py-2">Amount</th>
                    <th className="text-right py-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {PAYMENT_HISTORY.map((p, i) => (
                    <tr key={i} className="border-b border-[var(--border)] last:border-0">
                      <td className="py-3 text-[var(--muted-foreground)]">{p.date}</td>
                      <td className="py-3">{p.type}</td>
                      <td className="py-3 text-right font-semibold">{formatPeso(p.amount)}</td>
                      <td className="py-3 text-right"><StatusBadge status={p.status} size="sm" /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="text-sm text-[var(--muted-foreground)]">No payment records yet.</p>
            )}
          </div>
        </div>

        {/* Sidebar info */}
        <div className="space-y-4">
          <div className="bg-white border border-[var(--border)] rounded-xl p-5">
            <h3 className="font-display font-semibold mb-3">Reservation Details</h3>
            <div className="space-y-2.5 text-sm">
              {[
                { label: "Reservation ID", value: res.reservationId },
                { label: "Property Code", value: res.propertyCode },
                { label: "Date Reserved", value: res.dateReserved },
                { label: "Assigned Agent", value: res.agent },
                { label: "Status", value: isCancelled ? "Cancelled" : res.status },
                ...(isCancelled && (res.cancelReason || cancelReason) ? [{ label: "Cancel Reason", value: res.cancelReason ?? cancelReason }] : []),
              ].map((item) => (
                <div key={item.label} className="flex justify-between gap-2">
                  <span className="text-[var(--muted-foreground)]">{item.label}</span>
                  <span className="font-medium text-right">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[var(--secondary)] rounded-xl p-4 text-sm">
            <p className="font-semibold mb-2">Need Help?</p>
            <p className="text-xs text-[var(--muted-foreground)] mb-3 leading-relaxed">Contact your assigned agent or our support team for any reservation concerns.</p>
            <Link to="/contact" className="w-full block text-center py-2 bg-[var(--primary)] text-white text-xs font-semibold rounded-lg hover:opacity-90 transition-opacity">Contact Support</Link>
          </div>
        </div>
      </div>

      {/* Cancel Modal */}
      <Modal open={cancelOpen} onClose={() => setCancelOpen(false)} title="Cancel Reservation">
        <p className="text-sm text-[var(--muted-foreground)] mb-4 leading-relaxed">
          Are you sure you want to cancel reservation <strong>{res.reservationId}</strong>? This action cannot be undone. Please select a reason:
        </p>
        <div className="space-y-2 mb-5">
          {CANCEL_REASONS.map((reason) => (
            <label key={reason} className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${cancelReason === reason ? "border-[var(--primary)] bg-amber-50" : "border-[var(--border)] hover:bg-[var(--muted)]"}`}>
              <input type="radio" name="cancelReason" value={reason} checked={cancelReason === reason} onChange={() => setCancelReason(reason)} className="text-[var(--primary)]" />
              <span className="text-sm">{reason}</span>
            </label>
          ))}
        </div>
        <div className="flex gap-2">
          <button onClick={() => setCancelOpen(false)} className="flex-1 py-2.5 border border-[var(--border)] text-sm font-medium rounded-lg hover:bg-[var(--muted)] transition-colors">Keep Reservation</button>
          <button onClick={handleCancel} disabled={!cancelReason || cancelLoading} className="flex-1 py-2.5 bg-red-500 text-white text-sm font-semibold rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50">
            {cancelLoading ? "Cancelling..." : "Confirm Cancel"}
          </button>
        </div>
      </Modal>
    </div>
  );
}

import { FormEvent, useState } from "react";
import { formatPeso, Reservation } from "../../data/mockData";
import { createReservation, recordReservationPayment, TransactionRecord, updateReservationStatus, useAdminStore } from "../../data/adminStore";
import { useAdminToast } from "../../layouts/AdminLayout";
import StatusBadge from "../../components/StatusBadge";

const STATUSES: Reservation["status"][] = ["Pending", "Confirmed", "Downpayment", "Amortization", "Fully Paid", "Cancelled"];

export default function AdminReservations() {
  const { reservations, properties, customers, agents } = useAdminStore();
  const { showToast } = useAdminToast();
  const [statusFilter, setStatusFilter] = useState("All");
  const [selected, setSelected] = useState<string | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);

  const availableProps = properties.filter((p) => p.status === "Available");
  const [newForm, setNewForm] = useState({ propertyId: availableProps[0]?.id ?? properties[0]?.id ?? "", customerId: customers[0]?.id ?? "", agentName: agents[0]?.name ?? "", initialPayment: "50000" });
  const [nextStatus, setNextStatus] = useState<Reservation["status"]>("Confirmed");
  const [payForm, setPayForm] = useState<{ amount: string; method: TransactionRecord["method"]; type: TransactionRecord["type"] }>({ amount: "50000", method: "Bank Transfer", type: "Downpayment" });

  const filtered = reservations.filter((r) => statusFilter === "All" || r.status === statusFilter);
  const res = selected ? reservations.find((r) => r.id === selected) : null;

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    const created = createReservation({
      propertyId: newForm.propertyId || availableProps[0]?.id || properties[0]?.id,
      customerId: newForm.customerId || customers[0]?.id,
      agentName: newForm.agentName || agents[0]?.name,
      initialPayment: Number(newForm.initialPayment) || 0,
    });
    if (created) {
      setSelected(created.id);
      setNewOpen(false);
      showToast(`Created reservation ${created.reservationId}`);
    }
  };

  const handleStatusSave = (e: FormEvent) => {
    e.preventDefault();
    if (!res) return;
    updateReservationStatus(res.id, nextStatus);
    setStatusOpen(false);
    showToast(`Status updated to ${nextStatus}`);
  };

  const handlePayment = (e: FormEvent) => {
    e.preventDefault();
    if (!res) return;
    recordReservationPayment(res.id, Number(payForm.amount) || 0, payForm.method, payForm.type);
    setPaymentOpen(false);
    showToast(`Recorded payment of ${formatPeso(Number(payForm.amount) || 0)}`);
  };

  return (
    <div>
      <div className="mb-5 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold" style={{ color: "#E8EAF0" }}>Reservations</h1>
          <p className="text-sm" style={{ color: "#6B7A99" }}>{reservations.length} total records</p>
        </div>
        <button type="button" onClick={() => setNewOpen(true)} className="px-4 py-2 rounded-lg text-sm font-semibold text-white hover:opacity-90" style={{ background: "#4F8EF7" }}>+ New Reservation</button>
      </div>

      <div className="flex gap-2 mb-4 flex-wrap">
        {["All", ...STATUSES].map((s) => (
          <button key={s} type="button" onClick={() => setStatusFilter(s)}
            className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
            style={{ background: statusFilter === s ? "#4F8EF7" : "#1A2340", color: statusFilter === s ? "#fff" : "#A0AABF", border: `1px solid ${statusFilter === s ? "#4F8EF7" : "#2A3A5C"}` }}>
            {s}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className={`${res ? "lg:col-span-2" : "lg:col-span-3"} rounded-xl border overflow-hidden`} style={{ background: "#1A2340", borderColor: "#2A3A5C" }}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: "1px solid #2A3A5C", background: "#0F1629" }}>
                  {["Reservation ID", "Property", "Customer", "Date", "Amount Paid", "Balance", "Status"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold whitespace-nowrap" style={{ color: "#6B7A99" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id} onClick={() => setSelected(selected === r.id ? null : r.id)}
                    className="cursor-pointer transition-colors hover:bg-[#1E2D4A]"
                    style={{ borderBottom: "1px solid #2A3A5C", background: selected === r.id ? "#1E2D4A" : undefined }}>
                    <td className="px-4 py-3 font-mono text-xs" style={{ color: "#4F8EF7" }}>{r.reservationId}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: "#E8EAF0" }}>{r.propertyCode}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: "#A0AABF" }}>{r.customerName}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: "#A0AABF" }}>{r.dateReserved}</td>
                    <td className="px-4 py-3 text-xs font-semibold" style={{ color: "#4ADE80" }}>{formatPeso(r.amountPaid)}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: "#F59E0B" }}>{formatPeso(r.balance)}</td>
                    <td className="px-4 py-3"><StatusBadge status={r.status} size="sm" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {res && (
          <div className="rounded-xl border p-4" style={{ background: "#1A2340", borderColor: "#2A3A5C" }}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display font-semibold text-sm" style={{ color: "#E8EAF0" }}>Reservation Detail</h3>
              <button type="button" onClick={() => setSelected(null)} style={{ color: "#6B7A99" }} className="text-xs">✕</button>
            </div>
            <div className="rounded-lg overflow-hidden h-28 mb-3 bg-[#0F1629]">
              <img src={res.propertyImage} alt={res.propertyName} className="w-full h-full object-cover" />
            </div>
            <StatusBadge status={res.status} />
            <div className="mt-3 space-y-2 text-xs">
              {[
                { label: "Reservation ID", value: res.reservationId },
                { label: "Property", value: res.propertyName },
                { label: "Customer", value: res.customerName },
                { label: "Agent", value: res.agent },
                { label: "Date", value: res.dateReserved },
                { label: "Total Price", value: formatPeso(res.totalPrice) },
                { label: "Amount Paid", value: formatPeso(res.amountPaid) },
                { label: "Balance", value: formatPeso(res.balance) },
              ].map((item) => (
                <div key={item.label} className="flex justify-between">
                  <span style={{ color: "#6B7A99" }}>{item.label}</span>
                  <span className="font-medium text-right ml-2" style={{ color: "#A0AABF" }}>{item.value}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-2 mt-4">
              <button type="button" onClick={() => { setNextStatus(res.status); setStatusOpen(true); }} className="flex-1 py-2 rounded-lg text-xs font-semibold text-white" style={{ background: "#4F8EF7" }}>Update Status</button>
              <button type="button" onClick={() => setPaymentOpen(true)} className="flex-1 py-2 rounded-lg text-xs font-semibold border" style={{ borderColor: "#2A3A5C", color: "#A0AABF" }}>Record Payment</button>
            </div>
          </div>
        )}
      </div>

      {newOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={(e) => { if (e.target === e.currentTarget) setNewOpen(false); }}>
          <form onSubmit={handleCreate} className="w-full max-w-md rounded-xl border p-5 space-y-3" style={{ background: "#1A2340", borderColor: "#2A3A5C", color: "#E8EAF0" }}>
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold">New Reservation</h3>
              <button type="button" onClick={() => setNewOpen(false)} className="text-sm text-[#6B7A99]">✕</button>
            </div>
            <label className="block text-xs">Property<select value={newForm.propertyId} onChange={(e) => setNewForm({ ...newForm, propertyId: e.target.value })} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]">{(availableProps.length ? availableProps : properties).map((p) => <option key={p.id} value={p.id}>{p.code} — {p.name} ({formatPeso(p.price)})</option>)}</select></label>
            <label className="block text-xs">Customer<select value={newForm.customerId} onChange={(e) => setNewForm({ ...newForm, customerId: e.target.value })} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]">{customers.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.email})</option>)}</select></label>
            <label className="block text-xs">Assigned Agent<select value={newForm.agentName} onChange={(e) => setNewForm({ ...newForm, agentName: e.target.value })} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]">{agents.map((a) => <option key={a.id} value={a.name}>{a.name}</option>)}</select></label>
            <label className="block text-xs">Initial Payment (₱)<input type="number" min="0" value={newForm.initialPayment} onChange={(e) => setNewForm({ ...newForm, initialPayment: e.target.value })} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]" /></label>
            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => setNewOpen(false)} className="flex-1 rounded-lg border border-[#2A3A5C] py-2 text-xs font-semibold text-[#A0AABF]">Cancel</button>
              <button type="submit" className="flex-1 rounded-lg py-2 text-xs font-semibold text-white" style={{ background: "#4F8EF7" }}>Create Reservation</button>
            </div>
          </form>
        </div>
      )}

      {statusOpen && res && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={(e) => { if (e.target === e.currentTarget) setStatusOpen(false); }}>
          <form onSubmit={handleStatusSave} className="w-full max-w-sm rounded-xl border p-5 space-y-3" style={{ background: "#1A2340", borderColor: "#2A3A5C", color: "#E8EAF0" }}>
            <h3 className="font-display text-lg font-semibold">Update Status · {res.reservationId}</h3>
            <select value={nextStatus} onChange={(e) => setNextStatus(e.target.value as Reservation["status"])} className="w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]">
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => setStatusOpen(false)} className="flex-1 rounded-lg border border-[#2A3A5C] py-2 text-xs font-semibold text-[#A0AABF]">Cancel</button>
              <button type="submit" className="flex-1 rounded-lg py-2 text-xs font-semibold text-white" style={{ background: "#4F8EF7" }}>Save</button>
            </div>
          </form>
        </div>
      )}

      {paymentOpen && res && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={(e) => { if (e.target === e.currentTarget) setPaymentOpen(false); }}>
          <form onSubmit={handlePayment} className="w-full max-w-sm rounded-xl border p-5 space-y-3" style={{ background: "#1A2340", borderColor: "#2A3A5C", color: "#E8EAF0" }}>
            <h3 className="font-display text-lg font-semibold">Record Payment</h3>
            <p className="text-xs text-[#6B7A99]">Remaining balance: {formatPeso(res.balance)}</p>
            <label className="block text-xs">Amount (₱)<input required type="number" min="1" max={res.balance} value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]" /></label>
            <label className="block text-xs">Payment Type<select value={payForm.type} onChange={(e) => setPayForm({ ...payForm, type: e.target.value as TransactionRecord["type"] })} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]"><option>Reservation Fee</option><option>Downpayment</option><option>Amortization</option><option>Full Payment</option></select></label>
            <label className="block text-xs">Method<select value={payForm.method} onChange={(e) => setPayForm({ ...payForm, method: e.target.value as TransactionRecord["method"] })} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]"><option>Bank Transfer</option><option>GCash</option><option>Check</option><option>Cash</option></select></label>
            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => setPaymentOpen(false)} className="flex-1 rounded-lg border border-[#2A3A5C] py-2 text-xs font-semibold text-[#A0AABF]">Cancel</button>
              <button type="submit" className="flex-1 rounded-lg py-2 text-xs font-semibold text-white" style={{ background: "#4F8EF7" }}>Record</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

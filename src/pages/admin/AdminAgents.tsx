import { FormEvent, useState } from "react";
import { formatPeso } from "../../data/mockData";
import { addAgent, assignAgentToReservation, toggleAgentStatus, useAdminStore } from "../../data/adminStore";
import { useAdminToast } from "../../layouts/AdminLayout";

export default function AdminAgents() {
  const { agents, reservations } = useAdminStore();
  const { showToast } = useAdminToast();
  const [addOpen, setAddOpen] = useState(false);
  const [viewId, setViewId] = useState<string | null>(null);
  const [assignName, setAssignName] = useState<string | null>(null);
  const [selectedResId, setSelectedResId] = useState(reservations[0]?.id ?? "");
  const [form, setForm] = useState({ name: "", email: "", phone: "" });

  const viewAgent = viewId ? agents.find((a) => a.id === viewId) : null;

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    const created = addAgent(form);
    setAddOpen(false);
    setForm({ name: "", email: "", phone: "" });
    showToast(`Added agent ${created.name}`);
  };

  const handleAssign = (e: FormEvent) => {
    e.preventDefault();
    if (!assignName || !selectedResId) return;
    assignAgentToReservation(selectedResId, assignName);
    setAssignName(null);
    showToast(`Assigned ${assignName} to reservation`);
  };

  return (
    <div>
      <div className="mb-5 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold" style={{ color: "#E8EAF0" }}>Agents</h1>
          <p className="text-sm" style={{ color: "#6B7A99" }}>{agents.length} sales agents</p>
        </div>
        <button type="button" onClick={() => setAddOpen(true)} className="px-4 py-2 rounded-lg text-sm font-semibold text-white hover:opacity-90" style={{ background: "#4F8EF7" }}>+ Add Agent</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {agents.map((agent) => (
          <div key={agent.id} className="rounded-xl border p-5" style={{ background: "#1A2340", borderColor: "#2A3A5C" }}>
            <div className="flex items-center justify-between mb-3">
              <div className="w-12 h-12 rounded-full bg-[#4F8EF7] text-white text-xl font-bold flex items-center justify-center">
                {agent.name.charAt(0)}
              </div>
              <button type="button" onClick={() => { toggleAgentStatus(agent.id); showToast(`${agent.name} marked ${agent.status === "Active" ? "Inactive" : "Active"}`); }}
                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${agent.status === "Active" ? "bg-green-900/40 text-green-400" : "bg-red-900/30 text-red-400"}`}>
                {agent.status}
              </button>
            </div>
            <p className="font-semibold text-sm mb-0.5" style={{ color: "#E8EAF0" }}>{agent.name}</p>
            <p className="text-xs mb-3" style={{ color: "#6B7A99" }}>{agent.email}</p>
            <div className="space-y-1.5 text-xs">
              {[
                { label: "Total Sales", value: String(agent.sales) },
                { label: "Active Leads", value: String(agent.activeLeads) },
                { label: "Revenue", value: formatPeso(agent.revenue) },
              ].map((item) => (
                <div key={item.label} className="flex justify-between">
                  <span style={{ color: "#6B7A99" }}>{item.label}</span>
                  <span className="font-medium" style={{ color: item.label === "Revenue" ? "#4ADE80" : "#A0AABF" }}>{item.value}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-2 mt-4">
              <button type="button" onClick={() => setViewId(agent.id)} className="flex-1 py-1.5 rounded-lg text-xs font-semibold text-white" style={{ background: "#4F8EF7" }}>View</button>
              <button type="button" onClick={() => { setSelectedResId(reservations[0]?.id ?? ""); setAssignName(agent.name); }} className="flex-1 py-1.5 rounded-lg text-xs border" style={{ borderColor: "#2A3A5C", color: "#A0AABF" }}>Assign</button>
            </div>
          </div>
        ))}
      </div>

      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={(e) => { if (e.target === e.currentTarget) setAddOpen(false); }}>
          <form onSubmit={handleAdd} className="w-full max-w-sm rounded-xl border p-5 space-y-3" style={{ background: "#1A2340", borderColor: "#2A3A5C", color: "#E8EAF0" }}>
            <h3 className="font-display text-lg font-semibold">Add Sales Agent</h3>
            <label className="block text-xs">Name *<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]" /></label>
            <label className="block text-xs">Email *<input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]" /></label>
            <label className="block text-xs">Phone *<input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]" /></label>
            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => setAddOpen(false)} className="flex-1 rounded-lg border border-[#2A3A5C] py-2 text-xs font-semibold text-[#A0AABF]">Cancel</button>
              <button type="submit" className="flex-1 rounded-lg py-2 text-xs font-semibold text-white" style={{ background: "#4F8EF7" }}>Save Agent</button>
            </div>
          </form>
        </div>
      )}

      {viewAgent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={(e) => { if (e.target === e.currentTarget) setViewId(null); }}>
          <div className="w-full max-w-md rounded-xl border p-5 space-y-3" style={{ background: "#1A2340", borderColor: "#2A3A5C", color: "#E8EAF0" }}>
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold">{viewAgent.name}</h3>
              <button type="button" onClick={() => setViewId(null)} className="text-sm text-[#6B7A99]">✕</button>
            </div>
            <p className="text-xs text-[#A0AABF]">{viewAgent.email} · {viewAgent.phone}</p>
            <p className="text-xs font-semibold text-[#6B7A99] pt-2">ASSIGNED RESERVATIONS</p>
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {reservations.filter((r) => r.agent === viewAgent.name).length === 0 ? (
                <p className="text-xs text-[#6B7A99]">No reservations assigned yet.</p>
              ) : reservations.filter((r) => r.agent === viewAgent.name).map((r) => (
                <div key={r.id} className="rounded-lg bg-[#0F1629] p-3 text-xs flex justify-between">
                  <div><p className="font-semibold text-[#4F8EF7]">{r.reservationId}</p><p className="text-[#A0AABF]">{r.propertyName}</p></div>
                  <span className="text-[#4ADE80] font-semibold">{formatPeso(r.totalPrice)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {assignName && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={(e) => { if (e.target === e.currentTarget) setAssignName(null); }}>
          <form onSubmit={handleAssign} className="w-full max-w-sm rounded-xl border p-5 space-y-3" style={{ background: "#1A2340", borderColor: "#2A3A5C", color: "#E8EAF0" }}>
            <h3 className="font-display text-lg font-semibold">Assign {assignName}</h3>
            <label className="block text-xs">Reservation
              <select value={selectedResId} onChange={(e) => setSelectedResId(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]">
                {reservations.map((r) => <option key={r.id} value={r.id}>{r.reservationId} — {r.customerName}</option>)}
              </select>
            </label>
            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => setAssignName(null)} className="flex-1 rounded-lg border border-[#2A3A5C] py-2 text-xs font-semibold text-[#A0AABF]">Cancel</button>
              <button type="submit" className="flex-1 rounded-lg py-2 text-xs font-semibold text-white" style={{ background: "#4F8EF7" }}>Assign</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

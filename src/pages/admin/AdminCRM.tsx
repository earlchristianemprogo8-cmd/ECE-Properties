import { FormEvent, useState } from "react";
import { addLead, CrmLead, updateLeadStage, useAdminStore } from "../../data/adminStore";
import { useAdminToast } from "../../layouts/AdminLayout";

const STAGES: CrmLead["stage"][] = ["New", "Contacted", "Site Visit", "Qualified", "Converted"];

export default function AdminCRM() {
  const { leads, agents } = useAdminStore();
  const { showToast } = useAdminToast();
  const [stageFilter, setStageFilter] = useState("All");
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", interest: "", assignedAgent: agents[0]?.name ?? "Carlos Reyes", notes: "" });

  const filtered = leads.filter((l) => stageFilter === "All" || l.stage === stageFilter);

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    addLead(form);
    setAddOpen(false);
    setForm({ name: "", email: "", phone: "", interest: "", assignedAgent: agents[0]?.name ?? "Carlos Reyes", notes: "" });
    showToast("Lead added to CRM");
  };

  return (
    <div>
      <div className="mb-5 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold" style={{ color: "#E8EAF0" }}>CRM & Leads</h1>
          <p className="text-sm" style={{ color: "#6B7A99" }}>{leads.length} active leads and follow-ups</p>
        </div>
        <button type="button" onClick={() => setAddOpen(true)} className="px-4 py-2 rounded-lg text-sm font-semibold text-white hover:opacity-90" style={{ background: "#4F8EF7" }}>+ Add Lead</button>
      </div>

      <div className="flex gap-2 mb-4 flex-wrap">
        {["All", ...STAGES].map((s) => (
          <button key={s} type="button" onClick={() => setStageFilter(s)} className="px-3 py-1.5 rounded-full text-xs font-medium"
            style={{ background: stageFilter === s ? "#4F8EF7" : "#1A2340", color: stageFilter === s ? "#fff" : "#A0AABF", border: `1px solid ${stageFilter === s ? "#4F8EF7" : "#2A3A5C"}` }}>{s}</button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((lead) => (
          <div key={lead.id} className="rounded-xl border p-4 space-y-2.5" style={{ background: "#1A2340", borderColor: "#2A3A5C" }}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-sm" style={{ color: "#E8EAF0" }}>{lead.name}</p>
                <p className="text-xs" style={{ color: "#6B7A99" }}>{lead.email} · {lead.phone}</p>
              </div>
              <select value={lead.stage} onChange={(e) => { updateLeadStage(lead.id, e.target.value as CrmLead["stage"]); showToast(`${lead.name} moved to ${e.target.value}`); }}
                className="rounded-md border px-2 py-1 text-xs bg-[#0F1629] border-[#2A3A5C] text-[#E8EAF0]">
                {STAGES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <p className="text-xs" style={{ color: "#4F8EF7" }}>Interest: {lead.interest || "General inquiry"}</p>
            {lead.notes && <p className="text-xs rounded-lg bg-[#0F1629] p-2.5" style={{ color: "#A0AABF" }}>{lead.notes}</p>}
            <div className="flex justify-between text-[11px]" style={{ color: "#6B7A99" }}>
              <span>Agent: {lead.assignedAgent}</span>
              <span>Follow-up: {lead.nextFollowUp}</span>
            </div>
          </div>
        ))}
      </div>

      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={(e) => { if (e.target === e.currentTarget) setAddOpen(false); }}>
          <form onSubmit={handleAdd} className="w-full max-w-md rounded-xl border p-5 space-y-3" style={{ background: "#1A2340", borderColor: "#2A3A5C", color: "#E8EAF0" }}>
            <h3 className="font-display text-lg font-semibold">Add CRM Lead</h3>
            <label className="block text-xs">Name *<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]" /></label>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs">Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]" /></label>
              <label className="text-xs">Phone<input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]" /></label>
            </div>
            <label className="block text-xs">Property Interest<input value={form.interest} onChange={(e) => setForm({ ...form, interest: e.target.value })} placeholder="ECE Green Meadows" className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]" /></label>
            <label className="block text-xs">Assigned Agent<select value={form.assignedAgent} onChange={(e) => setForm({ ...form, assignedAgent: e.target.value })} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]">{agents.map((a) => <option key={a.id} value={a.name}>{a.name}</option>)}</select></label>
            <label className="block text-xs">Notes<textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]" /></label>
            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => setAddOpen(false)} className="flex-1 rounded-lg border border-[#2A3A5C] py-2 text-xs font-semibold text-[#A0AABF]">Cancel</button>
              <button type="submit" className="flex-1 rounded-lg py-2 text-xs font-semibold text-white" style={{ background: "#4F8EF7" }}>Save Lead</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

import { FormEvent, useState } from "react";
import { formatPeso } from "../../data/mockData";
import { addSalesDeal, SalesDeal, updateDealStage, useAdminStore } from "../../data/adminStore";
import { useAdminToast } from "../../layouts/AdminLayout";

const STAGES: SalesDeal["stage"][] = ["Inquiry", "Site Visit", "Reserved", "Closed Won"];

export default function AdminSales() {
  const { deals, agents, properties } = useAdminStore();
  const { showToast } = useAdminToast();
  const [stageFilter, setStageFilter] = useState<string>("All");
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({ title: "", customerName: "", propertyCode: properties[0]?.code ?? "ECE-HL-001", agent: agents[0]?.name ?? "Carlos Reyes", value: "4800000", stage: "Inquiry" as SalesDeal["stage"] });

  const filtered = deals.filter((d) => stageFilter === "All" || d.stage === stageFilter);
  const totalPipeline = deals.filter((d) => d.stage !== "Closed Won").reduce((s, d) => s + d.value, 0);
  const closedWon = deals.filter((d) => d.stage === "Closed Won").reduce((s, d) => s + d.value, 0);

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.customerName.trim()) return;
    addSalesDeal({ ...form, value: Number(form.value) || 0 });
    setAddOpen(false);
    setForm({ title: "", customerName: "", propertyCode: properties[0]?.code ?? "ECE-HL-001", agent: agents[0]?.name ?? "Carlos Reyes", value: "4800000", stage: "Inquiry" });
    showToast("Deal added to pipeline");
  };

  return (
    <div>
      <div className="mb-5 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold" style={{ color: "#E8EAF0" }}>Sales Pipeline</h1>
          <p className="text-sm" style={{ color: "#6B7A99" }}>Track deals from inquiry to closed sale</p>
        </div>
        <button type="button" onClick={() => setAddOpen(true)} className="px-4 py-2 rounded-lg text-sm font-semibold text-white hover:opacity-90" style={{ background: "#4F8EF7" }}>+ Add Deal</button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total Deals", value: String(deals.length), color: "#E8EAF0" },
          { label: "Active Pipeline", value: formatPeso(totalPipeline), color: "#4F8EF7" },
          { label: "Closed Won", value: formatPeso(closedWon), color: "#4ADE80" },
          { label: "Win Rate", value: `${deals.length ? Math.round((deals.filter((d) => d.stage === "Closed Won").length / deals.length) * 100) : 0}%`, color: "#F59E0B" },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-xl border p-4" style={{ background: "#1A2340", borderColor: "#2A3A5C" }}>
            <p className="font-display text-xl font-bold" style={{ color: kpi.color }}>{kpi.value}</p>
            <p className="text-xs mt-1" style={{ color: "#6B7A99" }}>{kpi.label}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-2 mb-4 flex-wrap">
        {["All", ...STAGES].map((s) => (
          <button key={s} type="button" onClick={() => setStageFilter(s)} className="px-3 py-1.5 rounded-full text-xs font-medium"
            style={{ background: stageFilter === s ? "#4F8EF7" : "#1A2340", color: stageFilter === s ? "#fff" : "#A0AABF", border: `1px solid ${stageFilter === s ? "#4F8EF7" : "#2A3A5C"}` }}>{s}</button>
        ))}
      </div>

      <div className="rounded-xl border overflow-hidden" style={{ background: "#1A2340", borderColor: "#2A3A5C" }}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: "1px solid #2A3A5C", background: "#0F1629" }}>
                {["Deal", "Customer", "Property", "Agent", "Value", "Stage", "Updated"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold whitespace-nowrap" style={{ color: "#6B7A99" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((d) => (
                <tr key={d.id} style={{ borderBottom: "1px solid #2A3A5C" }} className="hover:bg-[#1E2D4A]">
                  <td className="px-4 py-3 text-xs font-semibold" style={{ color: "#E8EAF0" }}>{d.title}</td>
                  <td className="px-4 py-3 text-xs" style={{ color: "#A0AABF" }}>{d.customerName}</td>
                  <td className="px-4 py-3 font-mono text-xs" style={{ color: "#4F8EF7" }}>{d.propertyCode}</td>
                  <td className="px-4 py-3 text-xs" style={{ color: "#A0AABF" }}>{d.agent}</td>
                  <td className="px-4 py-3 text-xs font-semibold" style={{ color: "#4ADE80" }}>{formatPeso(d.value)}</td>
                  <td className="px-4 py-3">
                    <select value={d.stage} onChange={(e) => { updateDealStage(d.id, e.target.value as SalesDeal["stage"]); showToast(`Deal moved to ${e.target.value}`); }}
                      className="rounded-md border px-2 py-1 text-xs bg-[#0F1629] border-[#2A3A5C] text-[#E8EAF0]">
                      {STAGES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-xs" style={{ color: "#6B7A99" }}>{d.updatedAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={(e) => { if (e.target === e.currentTarget) setAddOpen(false); }}>
          <form onSubmit={handleAdd} className="w-full max-w-md rounded-xl border p-5 space-y-3" style={{ background: "#1A2340", borderColor: "#2A3A5C", color: "#E8EAF0" }}>
            <h3 className="font-display text-lg font-semibold">New Sales Deal</h3>
            <label className="block text-xs">Deal Title *<input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Unit 8A — Reyes" className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]" /></label>
            <label className="block text-xs">Customer Name *<input required value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]" /></label>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs">Property Code<select value={form.propertyCode} onChange={(e) => setForm({ ...form, propertyCode: e.target.value })} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]">{properties.map((p) => <option key={p.id} value={p.code}>{p.code}</option>)}</select></label>
              <label className="text-xs">Agent<select value={form.agent} onChange={(e) => setForm({ ...form, agent: e.target.value })} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]">{agents.map((a) => <option key={a.id} value={a.name}>{a.name}</option>)}</select></label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs">Deal Value (₱)<input type="number" min="0" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]" /></label>
              <label className="text-xs">Stage<select value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value as SalesDeal["stage"] })} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]">{STAGES.map((s) => <option key={s}>{s}</option>)}</select></label>
            </div>
            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => setAddOpen(false)} className="flex-1 rounded-lg border border-[#2A3A5C] py-2 text-xs font-semibold text-[#A0AABF]">Cancel</button>
              <button type="submit" className="flex-1 rounded-lg py-2 text-xs font-semibold text-white" style={{ background: "#4F8EF7" }}>Save Deal</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

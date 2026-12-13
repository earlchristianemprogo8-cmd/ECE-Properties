import { FormEvent, useState } from "react";
import { formatPeso, Property } from "../../data/mockData";
import { addProperty, updateProperty, useAdminStore } from "../../data/adminStore";
import { useAdminToast } from "../../layouts/AdminLayout";
import StatusBadge from "../../components/StatusBadge";

const PROJECTS = ["ECE Green Meadows", "ECE Hillside Residences", "ECE Garden Villas", "ECE Bacolod Bay Residences", "ECE Lacson Business Hub", "ECE Silay Commerce Center", "ECE Talisay Corporate Center"];
const TYPES: Property["type"][] = ["House and Lot", "Lot Only", "Condominium", "Commercial Building"];

export default function AdminInventory() {
  const { properties, reservations } = useAdminStore();
  const { showToast } = useAdminToast();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selected, setSelected] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [historyId, setHistoryId] = useState<string | null>(null);

  const [newForm, setNewForm] = useState({ name: "", code: "", project: PROJECTS[0], type: TYPES[0], price: "4500000", area: "72", lotArea: "120", bedrooms: "3", bathrooms: "2", locationCity: "Silay" });
  const [editForm, setEditForm] = useState<{ name: string; price: string; status: Property["status"] }>({ name: "", price: "", status: "Available" });

  const filtered = properties.filter((p) =>
    (statusFilter === "All" || p.status === statusFilter) &&
    (p.name.toLowerCase().includes(search.toLowerCase()) || p.code.toLowerCase().includes(search.toLowerCase()))
  );

  const prop = selected ? properties.find((p) => p.id === selected) : null;
  const historyProp = historyId ? properties.find((p) => p.id === historyId) : null;
  const unitHistory = historyProp ? reservations.filter((r) => r.propertyId === historyProp.id || r.propertyCode === historyProp.code) : [];

  const openEdit = (p: Property) => {
    setEditForm({ name: p.name, price: String(p.price), status: p.status });
    setEditId(p.id);
  };

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!newForm.name.trim() || !newForm.code.trim()) return;
    const created = addProperty({
      name: newForm.name,
      code: newForm.code,
      project: newForm.project,
      type: newForm.type,
      price: Number(newForm.price) || 0,
      area: Number(newForm.area) || 0,
      lotArea: newForm.lotArea ? Number(newForm.lotArea) : undefined,
      bedrooms: Number(newForm.bedrooms) || 0,
      bathrooms: Number(newForm.bathrooms) || 0,
      locationCity: newForm.locationCity || "Bacolod",
    });
    setAddOpen(false);
    setSelected(created.id);
    setNewForm({ name: "", code: "", project: PROJECTS[0], type: TYPES[0], price: "4500000", area: "72", lotArea: "120", bedrooms: "3", bathrooms: "2", locationCity: "Silay" });
    showToast(`Added unit ${created.code}`);
  };

  const handleEdit = (e: FormEvent) => {
    e.preventDefault();
    if (!editId) return;
    updateProperty(editId, { name: editForm.name.trim(), price: Number(editForm.price) || 0, status: editForm.status });
    setEditId(null);
    showToast("Unit updated");
  };

  return (
    <div>
      <div className="mb-5 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold" style={{ color: "#E8EAF0" }}>Inventory</h1>
          <p className="text-sm" style={{ color: "#6B7A99" }}>{properties.length} total units</p>
        </div>
        <button type="button" onClick={() => setAddOpen(true)} className="px-4 py-2 rounded-lg text-sm font-semibold text-white hover:opacity-90" style={{ background: "#4F8EF7" }}>+ Add Unit</button>
      </div>

      <div className="flex gap-3 mb-4 flex-wrap">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or code..."
          style={{ background: "#1A2340", borderColor: "#2A3A5C", color: "#E8EAF0" }}
          className="flex-1 min-w-[180px] text-sm border rounded-lg px-3 py-2 focus:outline-none placeholder-[#6B7A99]" />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
          style={{ background: "#1A2340", borderColor: "#2A3A5C", color: "#E8EAF0" }}
          className="text-sm border rounded-lg px-3 py-2 focus:outline-none">
          {["All", "Available", "Reserved", "Sold"].map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className={`${prop ? "lg:col-span-2" : "lg:col-span-3"} rounded-xl border overflow-hidden`} style={{ background: "#1A2340", borderColor: "#2A3A5C" }}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: "1px solid #2A3A5C", background: "#0F1629" }}>
                  {["Code", "Name", "Project", "Type", "Price", "Status", ""].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold whitespace-nowrap" style={{ color: "#6B7A99" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id} onClick={() => setSelected(selected === p.id ? null : p.id)}
                    className="cursor-pointer transition-colors hover:bg-[#1E2D4A]"
                    style={{ borderBottom: "1px solid #2A3A5C", background: selected === p.id ? "#1E2D4A" : undefined }}>
                    <td className="px-4 py-3 font-mono text-xs" style={{ color: "#4F8EF7" }}>{p.code}</td>
                    <td className="px-4 py-3 font-medium text-xs" style={{ color: "#E8EAF0" }}>{p.name}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: "#A0AABF" }}>{p.project.replace("ECE ", "")}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: "#A0AABF" }}>{p.type}</td>
                    <td className="px-4 py-3 font-semibold text-xs" style={{ color: "#4ADE80" }}>{formatPeso(p.price)}</td>
                    <td className="px-4 py-3"><StatusBadge status={p.status} size="sm" /></td>
                    <td className="px-4 py-3">
                      <button type="button" onClick={(e) => { e.stopPropagation(); openEdit(p); }} className="text-xs hover:underline" style={{ color: "#4F8EF7" }}>Edit</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {prop && (
          <div className="rounded-xl border p-4" style={{ background: "#1A2340", borderColor: "#2A3A5C" }}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display font-semibold text-sm" style={{ color: "#E8EAF0" }}>Unit Detail</h3>
              <button type="button" onClick={() => setSelected(null)} style={{ color: "#6B7A99" }} className="text-xs hover:text-white">✕</button>
            </div>
            <div className="rounded-lg overflow-hidden h-36 mb-3 bg-[#0F1629]">
              <img src={prop.image} alt={prop.name} className="w-full h-full object-cover" />
            </div>
            <StatusBadge status={prop.status} />
            <p className="font-semibold mt-2 text-sm" style={{ color: "#E8EAF0" }}>{prop.name}</p>
            <p className="text-xs mt-0.5" style={{ color: "#6B7A99" }}>{prop.code}</p>
            <div className="mt-3 space-y-1.5 text-xs">
              {[
                { label: "Project", value: prop.project },
                { label: "Type", value: prop.type },
                { label: "Price", value: formatPeso(prop.price) },
                ...(prop.bedrooms > 0 ? [{ label: "Bedrooms", value: String(prop.bedrooms) }] : []),
                ...(prop.lotArea ? [{ label: "Lot Area", value: `${prop.lotArea} sqm` }] : []),
              ].map((item) => (
                <div key={item.label} className="flex justify-between">
                  <span style={{ color: "#6B7A99" }}>{item.label}</span>
                  <span className="font-medium" style={{ color: "#A0AABF" }}>{item.value}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-2 mt-4">
              <button type="button" onClick={() => openEdit(prop)} className="flex-1 py-2 rounded-lg text-xs font-semibold text-white" style={{ background: "#4F8EF7" }}>Edit</button>
              <button type="button" onClick={() => setHistoryId(prop.id)} className="flex-1 py-2 rounded-lg text-xs font-semibold border" style={{ borderColor: "#2A3A5C", color: "#A0AABF" }}>History</button>
            </div>
          </div>
        )}
      </div>

      {/* Add Unit Modal */}
      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={(e) => { if (e.target === e.currentTarget) setAddOpen(false); }}>
          <form onSubmit={handleAdd} className="w-full max-w-md rounded-xl border p-5 space-y-3" style={{ background: "#1A2340", borderColor: "#2A3A5C", color: "#E8EAF0" }}>
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold">Add Inventory Unit</h3>
              <button type="button" onClick={() => setAddOpen(false)} className="text-sm text-[#6B7A99]">✕</button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs">Code *<input required value={newForm.code} onChange={(e) => setNewForm({ ...newForm, code: e.target.value })} placeholder="ECE-HL-004" className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]" /></label>
              <label className="text-xs">City *<input required value={newForm.locationCity} onChange={(e) => setNewForm({ ...newForm, locationCity: e.target.value })} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]" /></label>
            </div>
            <label className="block text-xs">Unit Name *<input required value={newForm.name} onChange={(e) => setNewForm({ ...newForm, name: e.target.value })} placeholder="Casa Verde — Type D" className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]" /></label>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs">Project<select value={newForm.project} onChange={(e) => setNewForm({ ...newForm, project: e.target.value })} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]">{PROJECTS.map((pr) => <option key={pr}>{pr}</option>)}</select></label>
              <label className="text-xs">Type<select value={newForm.type} onChange={(e) => setNewForm({ ...newForm, type: e.target.value as Property["type"] })} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]">{TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <label className="text-xs">Price (₱)<input required type="number" min="0" value={newForm.price} onChange={(e) => setNewForm({ ...newForm, price: e.target.value })} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]" /></label>
              <label className="text-xs">Floor sqm<input type="number" min="0" value={newForm.area} onChange={(e) => setNewForm({ ...newForm, area: e.target.value })} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]" /></label>
              <label className="text-xs">Lot sqm<input type="number" min="0" value={newForm.lotArea} onChange={(e) => setNewForm({ ...newForm, lotArea: e.target.value })} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]" /></label>
            </div>
            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => setAddOpen(false)} className="flex-1 rounded-lg border border-[#2A3A5C] py-2 text-xs font-semibold text-[#A0AABF]">Cancel</button>
              <button type="submit" className="flex-1 rounded-lg py-2 text-xs font-semibold text-white" style={{ background: "#4F8EF7" }}>Save Unit</button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Unit Modal */}
      {editId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={(e) => { if (e.target === e.currentTarget) setEditId(null); }}>
          <form onSubmit={handleEdit} className="w-full max-w-sm rounded-xl border p-5 space-y-3" style={{ background: "#1A2340", borderColor: "#2A3A5C", color: "#E8EAF0" }}>
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold">Edit Unit</h3>
              <button type="button" onClick={() => setEditId(null)} className="text-sm text-[#6B7A99]">✕</button>
            </div>
            <label className="block text-xs">Name<input required value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]" /></label>
            <label className="block text-xs">Price (₱)<input required type="number" min="0" value={editForm.price} onChange={(e) => setEditForm({ ...editForm, price: e.target.value })} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]" /></label>
            <label className="block text-xs">Status<select value={editForm.status} onChange={(e) => setEditForm({ ...editForm, status: e.target.value as Property["status"] })} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]"><option>Available</option><option>Reserved</option><option>Sold</option></select></label>
            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => setEditId(null)} className="flex-1 rounded-lg border border-[#2A3A5C] py-2 text-xs font-semibold text-[#A0AABF]">Cancel</button>
              <button type="submit" className="flex-1 rounded-lg py-2 text-xs font-semibold text-white" style={{ background: "#4F8EF7" }}>Update</button>
            </div>
          </form>
        </div>
      )}

      {/* History Modal */}
      {historyProp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={(e) => { if (e.target === e.currentTarget) setHistoryId(null); }}>
          <div className="w-full max-w-md rounded-xl border p-5" style={{ background: "#1A2340", borderColor: "#2A3A5C", color: "#E8EAF0" }}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-lg font-semibold">History · {historyProp.code}</h3>
              <button type="button" onClick={() => setHistoryId(null)} className="text-sm text-[#6B7A99]">✕</button>
            </div>
            {unitHistory.length === 0 ? (
              <p className="text-sm text-[#6B7A99] py-6 text-center">No reservation records for this unit yet.</p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {unitHistory.map((r) => (
                  <div key={r.id} className="rounded-lg p-3 text-xs bg-[#0F1629] flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-[#4F8EF7]">{r.reservationId}</p>
                      <p className="text-[#A0AABF]">{r.customerName} · {r.dateReserved}</p>
                    </div>
                    <StatusBadge status={r.status} size="sm" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

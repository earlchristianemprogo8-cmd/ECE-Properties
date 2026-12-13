import { FormEvent, useState } from "react";
import { formatPeso } from "../../data/mockData";
import { addCustomer, toggleCustomerStatus, useAdminStore } from "../../data/adminStore";
import { useAdminToast } from "../../layouts/AdminLayout";

export default function AdminCustomers() {
  const { customers, reservations } = useAdminStore();
  const { showToast } = useAdminToast();
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "" });

  const filtered = customers.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase())
  );

  const customer = selected ? customers.find((c) => c.id === selected) : null;
  const customerReservations = selected ? reservations.filter((r) => r.customerId === selected) : [];

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    const created = addCustomer(form);
    setAddOpen(false);
    setSelected(created.id);
    setForm({ name: "", email: "", phone: "" });
    showToast(`Added customer ${created.name}`);
  };

  return (
    <div>
      <div className="mb-5 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold" style={{ color: "#E8EAF0" }}>Customers</h1>
          <p className="text-sm" style={{ color: "#6B7A99" }}>{customers.length} registered customers</p>
        </div>
        <button type="button" onClick={() => setAddOpen(true)} className="px-4 py-2 rounded-lg text-sm font-semibold text-white hover:opacity-90" style={{ background: "#4F8EF7" }}>+ Add Customer</button>
      </div>

      <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search customers..."
        style={{ background: "#1A2340", borderColor: "#2A3A5C", color: "#E8EAF0" }}
        className="w-full mb-4 text-sm border rounded-lg px-3 py-2 focus:outline-none placeholder-[#6B7A99]" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className={`${customer ? "lg:col-span-2" : "lg:col-span-3"} rounded-xl border overflow-hidden`} style={{ background: "#1A2340", borderColor: "#2A3A5C" }}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: "1px solid #2A3A5C", background: "#0F1629" }}>
                  {["Name", "Email", "Phone", "Reservations", "Joined", "Status"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold whitespace-nowrap" style={{ color: "#6B7A99" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr key={c.id} onClick={() => setSelected(selected === c.id ? null : c.id)}
                    className="cursor-pointer transition-colors hover:bg-[#1E2D4A]"
                    style={{ borderBottom: "1px solid #2A3A5C", background: selected === c.id ? "#1E2D4A" : undefined }}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-[#4F8EF7] text-white text-xs font-bold flex items-center justify-center flex-shrink-0">{c.name.charAt(0)}</div>
                        <span className="text-xs font-medium" style={{ color: "#E8EAF0" }}>{c.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs" style={{ color: "#A0AABF" }}>{c.email}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: "#A0AABF" }}>{c.phone}</td>
                    <td className="px-4 py-3 text-xs text-center" style={{ color: "#E8EAF0" }}>{c.reservations}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: "#A0AABF" }}>{c.joinDate}</td>
                    <td className="px-4 py-3">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${c.status === "Active" ? "bg-green-900/40 text-green-400" : "bg-red-900/30 text-red-400"}`}>{c.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {customer && (
          <div className="rounded-xl border p-4" style={{ background: "#1A2340", borderColor: "#2A3A5C" }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-semibold text-sm" style={{ color: "#E8EAF0" }}>Customer Profile</h3>
              <button type="button" onClick={() => setSelected(null)} style={{ color: "#6B7A99" }} className="text-xs">✕</button>
            </div>
            <div className="text-center mb-4">
              <div className="w-14 h-14 rounded-full bg-[#4F8EF7] text-white text-xl font-bold flex items-center justify-center mx-auto mb-2">{customer.name.charAt(0)}</div>
              <p className="font-semibold text-sm" style={{ color: "#E8EAF0" }}>{customer.name}</p>
              <p className="text-xs" style={{ color: "#6B7A99" }}>{customer.email}</p>
            </div>
            <div className="space-y-2 text-xs mb-4">
              {[
                { label: "Phone", value: customer.phone },
                { label: "Joined", value: customer.joinDate },
                { label: "Reservations", value: String(customer.reservations) },
                { label: "Status", value: customer.status },
              ].map((item) => (
                <div key={item.label} className="flex justify-between">
                  <span style={{ color: "#6B7A99" }}>{item.label}</span>
                  <span className="font-medium" style={{ color: "#A0AABF" }}>{item.value}</span>
                </div>
              ))}
            </div>
            <button type="button" onClick={() => { toggleCustomerStatus(customer.id); showToast(`Customer marked ${customer.status === "Active" ? "Inactive" : "Active"}`); }}
              className="w-full mb-4 py-2 rounded-lg text-xs font-semibold border border-[#2A3A5C] hover:bg-[#1E2D4A]" style={{ color: "#E8EAF0" }}>
              {customer.status === "Active" ? "Deactivate Account" : "Activate Account"}
            </button>
            {customerReservations.length > 0 && (
              <div>
                <p className="text-xs font-semibold mb-2" style={{ color: "#6B7A99" }}>RESERVATIONS</p>
                <div className="space-y-1.5">
                  {customerReservations.map((r) => (
                    <div key={r.id} className="text-xs p-2 rounded-lg" style={{ background: "#0F1629" }}>
                      <p className="font-medium" style={{ color: "#4F8EF7" }}>{r.reservationId}</p>
                      <p style={{ color: "#A0AABF" }}>{r.propertyName}</p>
                      <p style={{ color: "#4ADE80" }}>{formatPeso(r.amountPaid)} paid</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={(e) => { if (e.target === e.currentTarget) setAddOpen(false); }}>
          <form onSubmit={handleAdd} className="w-full max-w-sm rounded-xl border p-5 space-y-3" style={{ background: "#1A2340", borderColor: "#2A3A5C", color: "#E8EAF0" }}>
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold">Add Customer</h3>
              <button type="button" onClick={() => setAddOpen(false)} className="text-sm text-[#6B7A99]">✕</button>
            </div>
            <label className="block text-xs">Full Name *<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Juan Santos" className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]" /></label>
            <label className="block text-xs">Email *<input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="juan@example.com" className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]" /></label>
            <label className="block text-xs">Phone *<input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+63 917 000 0000" className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]" /></label>
            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => setAddOpen(false)} className="flex-1 rounded-lg border border-[#2A3A5C] py-2 text-xs font-semibold text-[#A0AABF]">Cancel</button>
              <button type="submit" className="flex-1 rounded-lg py-2 text-xs font-semibold text-white" style={{ background: "#4F8EF7" }}>Save Customer</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

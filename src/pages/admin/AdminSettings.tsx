import { FormEvent, useEffect, useState } from "react";
import { resetAdminDemoData, updateSettings, useAdminStore } from "../../data/adminStore";
import { useAdminToast } from "../../layouts/AdminLayout";
import { isSupabaseConfigured } from "../../lib/supabase";

export default function AdminSettings() {
  const { settings } = useAdminStore();
  const { showToast } = useAdminToast();
  const [form, setForm] = useState(settings);

  useEffect(() => { setForm(settings); }, [settings]);

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    updateSettings(form);
    showToast("Settings saved");
  };

  return (
    <div className="max-w-3xl">
      <div className="mb-5">
        <h1 className="font-display text-2xl font-bold" style={{ color: "#E8EAF0" }}>Settings</h1>
        <p className="text-sm" style={{ color: "#6B7A99" }}>System configuration, reservation defaults, and database status</p>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        <div className="rounded-xl border p-5 space-y-4" style={{ background: "#1A2340", borderColor: "#2A3A5C", color: "#E8EAF0" }}>
          <h2 className="font-display font-semibold text-base">Company & Reservation Defaults</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="text-xs">Company Name<input value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]" /></label>
            <label className="text-xs">Support Email<input type="email" value={form.supportEmail} onChange={(e) => setForm({ ...form, supportEmail: e.target.value })} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]" /></label>
            <label className="text-xs">Support Phone<input value={form.supportPhone} onChange={(e) => setForm({ ...form, supportPhone: e.target.value })} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]" /></label>
            <label className="text-xs">Reservation Fee (₱)<input type="number" min="0" value={form.reservationFee} onChange={(e) => setForm({ ...form, reservationFee: Number(e.target.value) || 0 })} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]" /></label>
            <label className="text-xs">Default Downpayment (%)<input type="number" min="5" max="100" value={form.defaultDownpaymentPct} onChange={(e) => setForm({ ...form, defaultDownpaymentPct: Number(e.target.value) || 20 })} className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-[#0F1629] border-[#2A3A5C]" /></label>
          </div>
        </div>

        <div className="rounded-xl border p-5 space-y-3" style={{ background: "#1A2340", borderColor: "#2A3A5C", color: "#E8EAF0" }}>
          <h2 className="font-display font-semibold text-base">Workflow Preferences</h2>
          {[
            { key: "emailNotifications" as const, label: "Email notifications for new reservations and inquiries" },
            { key: "autoAssignAgents" as const, label: "Auto-assign available specialist to new leads" },
            { key: "maintenanceMode" as const, label: "Maintenance mode banner on public storefront" },
          ].map((item) => (
            <label key={item.key} className="flex items-center justify-between gap-3 rounded-lg bg-[#0F1629] p-3 text-sm cursor-pointer">
              <span className="text-[#A0AABF]">{item.label}</span>
              <input type="checkbox" checked={form[item.key]} onChange={(e) => setForm({ ...form, [item.key]: e.target.checked })} className="h-4 w-4 accent-[#4F8EF7]" />
            </label>
          ))}
        </div>

        <div className="rounded-xl border p-5 flex flex-wrap items-center justify-between gap-3" style={{ background: "#1A2340", borderColor: "#2A3A5C", color: "#E8EAF0" }}>
          <div>
            <p className="text-sm font-semibold">Supabase Connection</p>
            <p className="text-xs text-[#6B7A99]">
              {isSupabaseConfigured ? "Connected via VITE_SUPABASE_URL" : "Running in local browser storage mode (configure .env to connect Supabase)"}
            </p>
          </div>
          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${isSupabaseConfigured ? "bg-green-900/40 text-green-400" : "bg-amber-900/40 text-amber-300"}`}>
            {isSupabaseConfigured ? "Connected" : "Local Demo"}
          </span>
        </div>

        <div className="flex flex-wrap gap-3">
          <button type="submit" className="px-6 py-2.5 rounded-lg text-sm font-semibold text-white hover:opacity-90" style={{ background: "#4F8EF7" }}>Save Settings</button>
          <button type="button" onClick={() => { resetAdminDemoData(); showToast("Demo data reset to defaults"); }} className="px-5 py-2.5 rounded-lg text-sm font-medium border border-[#2A3A5C] text-[#A0AABF] hover:bg-[#1E2D4A]">Reset Demo Data</button>
        </div>
      </form>
    </div>
  );
}

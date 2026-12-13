import { useState } from "react";
import { formatPeso } from "../../data/mockData";
import { TransactionRecord, useAdminStore, verifyTransaction } from "../../data/adminStore";
import { useAdminToast } from "../../layouts/AdminLayout";

export default function AdminTransactions() {
  const { transactions } = useAdminStore();
  const { showToast } = useAdminToast();
  const [filter, setFilter] = useState<"All" | "Verified" | "Pending">("All");
  const [receipt, setReceipt] = useState<TransactionRecord | null>(null);

  const filtered = transactions.filter((t) => filter === "All" || t.status === filter);
  const totalVerified = transactions.filter((t) => t.status === "Verified").reduce((s, t) => s + t.amount, 0);

  return (
    <div>
      <div className="mb-5 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold" style={{ color: "#E8EAF0" }}>Transactions</h1>
          <p className="text-sm" style={{ color: "#6B7A99" }}>{transactions.length} payment records · {formatPeso(totalVerified)} verified</p>
        </div>
        <div className="flex gap-2">
          {(["All", "Verified", "Pending"] as const).map((s) => (
            <button key={s} type="button" onClick={() => setFilter(s)} className="px-3 py-1.5 rounded-full text-xs font-medium"
              style={{ background: filter === s ? "#4F8EF7" : "#1A2340", color: filter === s ? "#fff" : "#A0AABF", border: `1px solid ${filter === s ? "#4F8EF7" : "#2A3A5C"}` }}>{s}</button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border overflow-hidden" style={{ background: "#1A2340", borderColor: "#2A3A5C" }}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: "1px solid #2A3A5C", background: "#0F1629" }}>
                {["Reference", "Reservation", "Customer", "Property", "Type", "Method", "Amount", "Date", "Status", ""].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold whitespace-nowrap" style={{ color: "#6B7A99" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((t) => (
                <tr key={t.id} style={{ borderBottom: "1px solid #2A3A5C" }} className="hover:bg-[#1E2D4A]">
                  <td className="px-4 py-3 font-mono text-xs" style={{ color: "#4F8EF7" }}>{t.reference}</td>
                  <td className="px-4 py-3 font-mono text-xs" style={{ color: "#A0AABF" }}>{t.reservationId}</td>
                  <td className="px-4 py-3 text-xs" style={{ color: "#E8EAF0" }}>{t.customerName}</td>
                  <td className="px-4 py-3 text-xs" style={{ color: "#A0AABF" }}>{t.propertyCode}</td>
                  <td className="px-4 py-3 text-xs" style={{ color: "#A0AABF" }}>{t.type}</td>
                  <td className="px-4 py-3 text-xs" style={{ color: "#A0AABF" }}>{t.method}</td>
                  <td className="px-4 py-3 text-xs font-semibold" style={{ color: "#4ADE80" }}>{formatPeso(t.amount)}</td>
                  <td className="px-4 py-3 text-xs" style={{ color: "#6B7A99" }}>{t.date}</td>
                  <td className="px-4 py-3">
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${t.status === "Verified" ? "bg-green-900/40 text-green-400" : "bg-amber-900/40 text-amber-300"}`}>{t.status}</span>
                  </td>
                  <td className="px-4 py-3 text-xs flex gap-2">
                    {t.status === "Pending" && (
                      <button type="button" onClick={() => { verifyTransaction(t.id); showToast(`Verified ${t.reference}`); }} className="text-[#4ADE80] hover:underline">Verify</button>
                    )}
                    <button type="button" onClick={() => setReceipt(t)} className="text-[#4F8EF7] hover:underline">Receipt</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {receipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={(e) => { if (e.target === e.currentTarget) setReceipt(null); }}>
          <div className="w-full max-w-sm rounded-xl border p-5 space-y-3" style={{ background: "#1A2340", borderColor: "#2A3A5C", color: "#E8EAF0" }}>
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold">Official Receipt</h3>
              <button type="button" onClick={() => setReceipt(null)} className="text-sm text-[#6B7A99]">✕</button>
            </div>
            <div className="rounded-lg bg-[#0F1629] p-4 space-y-2 text-xs">
              {[
                ["Reference", receipt.reference],
                ["Reservation", receipt.reservationId],
                ["Customer", receipt.customerName],
                ["Property", receipt.propertyCode],
                ["Type", receipt.type],
                ["Method", receipt.method],
                ["Date", receipt.date],
                ["Status", receipt.status],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between"><span className="text-[#6B7A99]">{k}</span><span className="font-medium">{v}</span></div>
              ))}
              <div className="border-t border-[#2A3A5C] pt-2 flex justify-between text-sm font-bold">
                <span>Amount</span><span className="text-[#4ADE80]">{formatPeso(receipt.amount)}</span>
              </div>
            </div>
            <button type="button" onClick={() => window.print()} className="w-full py-2 rounded-lg text-xs font-semibold text-white" style={{ background: "#4F8EF7" }}>Print Receipt</button>
          </div>
        </div>
      )}
    </div>
  );
}

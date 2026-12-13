import { useState } from "react";
import { Link } from "react-router";
import { RESERVATIONS, formatPeso } from "../../data/mockData";
import StatusBadge from "../../components/StatusBadge";

const STATUSES = ["All", "Pending", "Confirmed", "Downpayment", "Amortization", "Fully Paid", "Cancelled"];
const PROJECTS = ["All Projects", "ECE Green Meadows", "ECE Hillside Residences", "ECE Garden Villas"];

export default function MyReservations() {
  const [status, setStatus] = useState("All");
  const [project, setProject] = useState("All Projects");
  const [view, setView] = useState<"grid" | "list">("list");

  const filtered = RESERVATIONS.filter((r) =>
    r.customerId === "cust-001" &&
    (status === "All" || r.status === status) &&
    (project === "All Projects" || r.propertyProject === project)
  );

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold mb-1">My Reservations</h1>
          <p className="text-[var(--muted-foreground)] text-sm">{filtered.length} reservation{filtered.length !== 1 ? "s" : ""}</p>
        </div>
        <Link to="/reservations/new" className="flex items-center gap-2 px-5 py-2.5 bg-[var(--primary)] text-white font-semibold rounded-lg hover:opacity-90 transition-opacity text-sm">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          New Reservation
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6 items-center">
        <select value={status} onChange={(e) => setStatus(e.target.value)}
          className="text-sm border border-[var(--border)] rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-[var(--primary)]">
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select value={project} onChange={(e) => setProject(e.target.value)}
          className="text-sm border border-[var(--border)] rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-[var(--primary)]">
          {PROJECTS.map((p) => <option key={p}>{p}</option>)}
        </select>
        <div className="ml-auto flex gap-1">
          <button onClick={() => setView("list")} className={`w-8 h-8 flex items-center justify-center rounded-lg text-xs transition-colors ${view === "list" ? "bg-[var(--primary)] text-white" : "border border-[var(--border)] hover:bg-[var(--muted)]"}`}>≡</button>
          <button onClick={() => setView("grid")} className={`w-8 h-8 flex items-center justify-center rounded-lg text-xs transition-colors ${view === "grid" ? "bg-[var(--primary)] text-white" : "border border-[var(--border)] hover:bg-[var(--muted)]"}`}>⊞</button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20 bg-white border border-[var(--border)] rounded-xl">
          <p className="text-5xl mb-4">📋</p>
          <h3 className="font-semibold text-lg mb-1">No reservations found</h3>
          <p className="text-[var(--muted-foreground)] text-sm mb-5">
            {status !== "All" || project !== "All Projects" ? "Try adjusting your filters." : "You haven't made a reservation yet."}
          </p>
          <Link to="/properties" className="px-5 py-2 bg-[var(--primary)] text-white text-sm font-semibold rounded-lg hover:opacity-90">Browse Properties</Link>
        </div>
      ) : view === "list" ? (
        <div className="space-y-3">
          {filtered.map((res) => (
            <div key={res.id} className={`bg-white border rounded-xl p-5 transition-all ${res.status === "Cancelled" ? "opacity-60 border-[var(--border)]" : "border-[var(--border)] hover:shadow-md"}`}>
              <div className="flex items-start gap-4 flex-wrap">
                <div className="w-20 h-20 rounded-xl overflow-hidden bg-[var(--muted)] flex-shrink-0">
                  <img src={res.propertyImage} alt={res.propertyName} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <div>
                      <p className="text-xs text-[var(--muted-foreground)] font-medium">{res.propertyProject}</p>
                      <h3 className="font-display font-semibold text-base">{res.propertyName}</h3>
                      <p className="text-xs text-[var(--muted-foreground)] mt-0.5">{res.propertyCode} · {res.reservationId}</p>
                    </div>
                    <StatusBadge status={res.status} />
                  </div>
                  <div className="flex flex-wrap gap-4 mt-3 text-sm">
                    <div>
                      <p className="text-xs text-[var(--muted-foreground)]">Date Reserved</p>
                      <p className="font-medium">{res.dateReserved}</p>
                    </div>
                    <div>
                      <p className="text-xs text-[var(--muted-foreground)]">Amount Paid</p>
                      <p className="font-medium text-[#059669]">{formatPeso(res.amountPaid)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-[var(--muted-foreground)]">Remaining Balance</p>
                      <p className="font-medium text-[var(--primary)]">{formatPeso(res.balance)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-[var(--muted-foreground)]">Agent</p>
                      <p className="font-medium">{res.agent}</p>
                    </div>
                  </div>
                </div>
                <Link to={`/reservations/${res.id}`}
                  className="px-4 py-2 border border-[var(--border)] text-sm font-medium rounded-lg hover:bg-[var(--muted)] hover:border-[var(--primary)] transition-all flex-shrink-0">
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((res) => (
            <Link key={res.id} to={`/reservations/${res.id}`}
              className={`bg-white border rounded-xl overflow-hidden hover:shadow-lg transition-all ${res.status === "Cancelled" ? "opacity-60" : ""}`}>
              <div className="h-40 bg-[var(--muted)]">
                <img src={res.propertyImage} alt={res.propertyName} className="w-full h-full object-cover" />
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <StatusBadge status={res.status} size="sm" />
                  <span className="text-xs text-[var(--muted-foreground)]">{res.dateReserved}</span>
                </div>
                <p className="font-semibold text-sm">{res.propertyName}</p>
                <p className="text-xs text-[var(--muted-foreground)] mt-0.5">{res.reservationId}</p>
                <div className="mt-3 pt-3 border-t border-[var(--border)] flex justify-between text-xs">
                  <span>Paid: <strong className="text-[#059669]">{formatPeso(res.amountPaid)}</strong></span>
                  <span>Bal: <strong className="text-[var(--primary)]">{formatPeso(res.balance)}</strong></span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

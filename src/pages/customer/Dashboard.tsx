import { Link } from "react-router";
import { useAuth } from "../../context/AuthContext";
import { RESERVATIONS, PROPERTIES, formatPeso } from "../../data/mockData";
import StatusBadge from "../../components/StatusBadge";

export default function CustomerDashboard() {
  const { user } = useAuth();
  const userReservations = RESERVATIONS.filter((r) => r.customerId === "cust-001");
  const activeReservations = userReservations.filter((r) => r.status !== "Cancelled" && r.status !== "Fully Paid");
  const available = PROPERTIES.filter((p) => p.status === "Available").slice(0, 3);

  const totalPaid = userReservations.reduce((s, r) => s + r.amountPaid, 0);

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      {/* Header */}
      <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
        <div>
          <p className="text-[var(--muted-foreground)] text-sm">Welcome back,</p>
          <h1 className="font-display text-3xl font-bold">{user?.name ?? "Customer"}</h1>
        </div>
        <Link to="/reservations/new" className="flex items-center gap-2 px-5 py-2.5 bg-[var(--primary)] text-white font-semibold rounded-lg hover:opacity-90 transition-opacity text-sm">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          New Reservation
        </Link>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {[
          { label: "Active Reservations", value: String(activeReservations.length), icon: "📋", color: "var(--primary)" },
          { label: "Total Paid", value: formatPeso(totalPaid), icon: "💰", color: "#059669" },
          { label: "Pending Balance", value: formatPeso(userReservations.reduce((s, r) => s + r.balance, 0)), icon: "📅", color: "#F59E0B" },
          { label: "Total Reservations", value: String(userReservations.length), icon: "🏠", color: "#3B82F6" },
        ].map((card) => (
          <div key={card.label} className="bg-white border border-[var(--border)] rounded-xl p-5">
            <p className="text-xl mb-2">{card.icon}</p>
            <p className="font-display text-xl font-bold" style={{ color: card.color }}>{card.value}</p>
            <p className="text-xs text-[var(--muted-foreground)] mt-0.5 font-medium">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Reservations */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl font-bold">My Reservations</h2>
            <Link to="/reservations" className="text-sm text-[var(--primary)] hover:underline font-medium">View all →</Link>
          </div>
          {userReservations.length === 0 ? (
            <div className="bg-white border border-[var(--border)] rounded-xl p-10 text-center">
              <p className="text-4xl mb-3">🏠</p>
              <p className="font-semibold mb-1">No reservations yet</p>
              <p className="text-sm text-[var(--muted-foreground)] mb-4">Start your home ownership journey today</p>
              <Link to="/properties" className="px-5 py-2 bg-[var(--primary)] text-white text-sm font-semibold rounded-lg hover:opacity-90">Browse Properties</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {userReservations.slice(0, 3).map((res) => (
                <Link key={res.id} to={`/reservations/${res.id}`}
                  className="flex items-center gap-4 bg-white border border-[var(--border)] rounded-xl p-4 hover:shadow-md hover:border-[var(--primary)] transition-all group">
                  <div className="w-16 h-16 rounded-lg overflow-hidden bg-[var(--muted)] flex-shrink-0">
                    <img src={res.propertyImage} alt={res.propertyName} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-sm truncate group-hover:text-[var(--primary)] transition-colors">{res.propertyName}</p>
                      <StatusBadge status={res.status} size="sm" />
                    </div>
                    <p className="text-xs text-[var(--muted-foreground)] mt-0.5">{res.reservationId} · {res.dateReserved}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs">
                      <span className="text-[#059669] font-medium">Paid: {formatPeso(res.amountPaid)}</span>
                      <span className="text-[var(--muted-foreground)]">Balance: {formatPeso(res.balance)}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Quick actions + available */}
        <div className="space-y-5">
          <div className="bg-white border border-[var(--border)] rounded-xl p-5">
            <h3 className="font-display font-semibold mb-3">Quick Actions</h3>
            <div className="space-y-2">
              {[
                { label: "Browse Properties", to: "/properties", icon: "🔍" },
                { label: "My Reservations", to: "/reservations", icon: "📋" },
                { label: "My Profile", to: "/profile", icon: "👤" },
                { label: "Contact Support", to: "/contact", icon: "💬" },
              ].map((action) => (
                <Link key={action.to} to={action.to}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-[var(--muted)] transition-colors text-sm">
                  <span>{action.icon}</span>
                  <span className="font-medium">{action.label}</span>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="ml-auto text-[var(--muted-foreground)]"><path d="M9 18l6-6-6-6"/></svg>
                </Link>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[var(--border)] rounded-xl p-5">
            <h3 className="font-display font-semibold mb-3">New Listings</h3>
            <div className="space-y-3">
              {available.map((p) => (
                <Link key={p.id} to={`/properties/${p.id}`} className="flex gap-3 items-center group hover:bg-[var(--muted)] -mx-2 px-2 py-2 rounded-lg transition-colors">
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-[var(--muted)] flex-shrink-0">
                    <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate group-hover:text-[var(--primary)] transition-colors">{p.name}</p>
                    <p className="text-xs text-[var(--primary)] font-bold">{formatPeso(p.price)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

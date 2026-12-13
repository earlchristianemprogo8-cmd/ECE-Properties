import { Link } from "react-router";
import { formatPeso } from "../../data/mockData";
import { useAdminStore } from "../../data/adminStore";
import StatusBadge from "../../components/StatusBadge";

export default function AdminDashboard() {
  const { reservations, customers, agents, properties } = useAdminStore();

  const totalRevenue = reservations.reduce((s, r) => s + r.amountPaid, 0);
  const availableUnits = properties.filter((p) => p.status === "Available").length;
  const activeReservations = reservations.filter((r) => r.status !== "Cancelled").length;

  const kpis = [
    { label: "Total Revenue", value: formatPeso(totalRevenue), delta: "+12.4%", up: true, icon: "₱" },
    { label: "Active Reservations", value: String(activeReservations), delta: `${reservations.length} total`, up: true, icon: "📋" },
    { label: "Registered Customers", value: String(customers.length), delta: `${customers.filter((c) => c.status === "Active").length} active`, up: true, icon: "👥" },
    { label: "Available Units", value: String(availableUnits), delta: `${properties.length} total`, up: false, icon: "🏠" },
  ];

  const recent = reservations.slice(0, 5);

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold" style={{ color: "#E8EAF0" }}>Dashboard</h1>
        <p className="text-sm mt-0.5" style={{ color: "#6B7A99" }}>Overview of ECE Properties operations</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="rounded-xl p-4 border" style={{ background: "#1A2340", borderColor: "#2A3A5C" }}>
            <div className="flex items-start justify-between mb-2">
              <span className="text-xl">{kpi.icon}</span>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${kpi.up ? "bg-green-900/40 text-green-400" : "bg-[#1E2D4A] text-[#6B7A99]"}`}>{kpi.delta}</span>
            </div>
            <p className="font-display text-xl font-bold" style={{ color: "#E8EAF0" }}>{kpi.value}</p>
            <p className="text-xs mt-0.5" style={{ color: "#6B7A99" }}>{kpi.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Recent Reservations */}
        <div className="lg:col-span-2 rounded-xl border" style={{ background: "#1A2340", borderColor: "#2A3A5C" }}>
          <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: "#2A3A5C" }}>
            <h2 className="font-display font-semibold" style={{ color: "#E8EAF0" }}>Recent Reservations</h2>
            <Link to="/admin/reservations" className="text-xs font-medium" style={{ color: "#4F8EF7" }}>View all →</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: "1px solid #2A3A5C" }}>
                  {["ID", "Property", "Customer", "Amount Paid", "Status"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold" style={{ color: "#6B7A99" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recent.map((r) => (
                  <tr key={r.id} style={{ borderBottom: "1px solid #2A3A5C" }} className="hover:bg-[#1E2D4A] transition-colors">
                    <td className="px-4 py-3 text-xs font-mono" style={{ color: "#4F8EF7" }}>{r.reservationId}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: "#E8EAF0" }}>{r.propertyCode}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: "#A0AABF" }}>{r.customerName}</td>
                    <td className="px-4 py-3 text-xs font-semibold" style={{ color: "#4ADE80" }}>{formatPeso(r.amountPaid)}</td>
                    <td className="px-4 py-3"><StatusBadge status={r.status} size="sm" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Side widgets */}
        <div className="space-y-4">
          <div className="rounded-xl border p-4" style={{ background: "#1A2340", borderColor: "#2A3A5C" }}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display font-semibold text-sm" style={{ color: "#E8EAF0" }}>Top Agents</h3>
              <Link to="/admin/agents" className="text-xs" style={{ color: "#4F8EF7" }}>All →</Link>
            </div>
            <div className="space-y-2.5">
              {agents.slice(0, 3).map((agent, i) => (
                <div key={agent.id} className="flex items-center gap-2">
                  <span className="text-xs w-4" style={{ color: "#6B7A99" }}>{i + 1}</span>
                  <div className="w-7 h-7 rounded-full bg-[#4F8EF7] text-white text-xs font-bold flex items-center justify-center flex-shrink-0">{agent.name.charAt(0)}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate" style={{ color: "#E8EAF0" }}>{agent.name}</p>
                    <p className="text-[10px]" style={{ color: "#6B7A99" }}>{agent.sales} sales</p>
                  </div>
                  <span className="text-xs font-semibold" style={{ color: "#4ADE80" }}>{formatPeso(agent.revenue)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border p-4" style={{ background: "#1A2340", borderColor: "#2A3A5C" }}>
            <h3 className="font-display font-semibold text-sm mb-3" style={{ color: "#E8EAF0" }}>Inventory Status</h3>
            {[
              { label: "Available", count: properties.filter((p) => p.status === "Available").length, color: "#4ADE80" },
              { label: "Reserved", count: properties.filter((p) => p.status === "Reserved").length, color: "#F59E0B" },
              { label: "Sold", count: properties.filter((p) => p.status === "Sold").length, color: "#EF4444" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2 mb-2">
                <span style={{ background: item.color }} className="w-2 h-2 rounded-full flex-shrink-0" />
                <span className="text-xs flex-1" style={{ color: "#A0AABF" }}>{item.label}</span>
                <span className="text-xs font-bold" style={{ color: "#E8EAF0" }}>{item.count}</span>
                <div className="w-16 h-1.5 rounded-full overflow-hidden" style={{ background: "#2A3A5C" }}>
                  <div className="h-full rounded-full" style={{ background: item.color, width: `${properties.length ? (item.count / properties.length) * 100 : 0}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border p-4" style={{ background: "#1A2340", borderColor: "#2A3A5C" }}>
            <h3 className="font-display font-semibold text-sm mb-3" style={{ color: "#E8EAF0" }}>Quick Access</h3>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: "Customers", to: "/admin/customers", icon: "👥" },
                { label: "Inventory", to: "/admin/inventory", icon: "🏠" },
                { label: "Sales", to: "/admin/sales", icon: "📈" },
                { label: "Transactions", to: "/admin/transactions", icon: "💰" },
                { label: "CRM", to: "/admin/crm", icon: "🎯" },
                { label: "Reports", to: "/admin/reports", icon: "📊" },
              ].map((item) => (
                <Link key={item.to} to={item.to}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors hover:bg-[#1E2D4A]"
                  style={{ color: "#A0AABF" }}>
                  <span>{item.icon}</span>{item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

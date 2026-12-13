import { formatPeso } from "../../data/mockData";
import { useAdminStore } from "../../data/adminStore";

const monthly = [
  { month: "Mar", revenue: 4_800_000, reservations: 3 },
  { month: "Apr", revenue: 6_200_000, reservations: 4 },
  { month: "May", revenue: 5_100_000, reservations: 3 },
  { month: "Jun", revenue: 8_400_000, reservations: 5 },
  { month: "Jul", revenue: 7_300_000, reservations: 4 },
  { month: "Aug", revenue: 9_100_000, reservations: 6 },
];

const maxRevenue = Math.max(...monthly.map((m) => m.revenue));

export default function AdminReports() {
  const { reservations, agents } = useAdminStore();
  const totalRevenue = reservations.reduce((s, r) => s + r.amountPaid, 0);
  const totalReservations = reservations.length;
  const activeAgents = agents.filter((a) => a.status === "Active").length;

  return (
    <div>
      <div className="mb-5">
        <h1 className="font-display text-2xl font-bold" style={{ color: "#E8EAF0" }}>Reports & Analytics</h1>
        <p className="text-sm" style={{ color: "#6B7A99" }}>Performance overview — September 2026</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total Revenue", value: formatPeso(totalRevenue), delta: "+12.4% vs last month" },
          { label: "Total Reservations", value: String(totalReservations), delta: "+3 this month" },
          { label: "Active Agents", value: String(activeAgents), delta: "of " + agents.length + " agents" },
          { label: "Avg. Sale Price", value: formatPeso(totalRevenue / Math.max(totalReservations, 1)), delta: "per unit" },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-xl border p-4" style={{ background: "#1A2340", borderColor: "#2A3A5C" }}>
            <p className="font-display text-xl font-bold" style={{ color: "#4F8EF7" }}>{kpi.value}</p>
            <p className="text-xs font-semibold mt-1" style={{ color: "#E8EAF0" }}>{kpi.label}</p>
            <p className="text-[10px] mt-0.5" style={{ color: "#6B7A99" }}>{kpi.delta}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Revenue chart */}
        <div className="rounded-xl border p-5" style={{ background: "#1A2340", borderColor: "#2A3A5C" }}>
          <h3 className="font-display font-semibold text-sm mb-4" style={{ color: "#E8EAF0" }}>Monthly Revenue</h3>
          <div className="flex items-end gap-3 h-40">
            {monthly.map((m) => (
              <div key={m.month} className="flex-1 flex flex-col items-center gap-1">
                <p className="text-[10px]" style={{ color: "#4ADE80" }}>{formatPeso(m.revenue / 1_000_000).replace("₱", "")}M</p>
                <div className="w-full rounded-t-sm transition-all" style={{
                  height: `${(m.revenue / maxRevenue) * 120}px`,
                  background: "linear-gradient(to top, #4F8EF7, #6BA8FF)"
                }} />
                <p className="text-[10px]" style={{ color: "#6B7A99" }}>{m.month}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Reservations chart */}
        <div className="rounded-xl border p-5" style={{ background: "#1A2340", borderColor: "#2A3A5C" }}>
          <h3 className="font-display font-semibold text-sm mb-4" style={{ color: "#E8EAF0" }}>Reservations by Month</h3>
          <div className="flex items-end gap-3 h-40">
            {monthly.map((m) => (
              <div key={m.month} className="flex-1 flex flex-col items-center gap-1">
                <p className="text-[10px]" style={{ color: "#4ADE80" }}>{m.reservations}</p>
                <div className="w-full rounded-t-sm" style={{
                  height: `${(m.reservations / 6) * 120}px`,
                  background: "linear-gradient(to top, #C9903A, #E8B060)"
                }} />
                <p className="text-[10px]" style={{ color: "#6B7A99" }}>{m.month}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Agent performance */}
        <div className="rounded-xl border p-5 lg:col-span-2" style={{ background: "#1A2340", borderColor: "#2A3A5C" }}>
          <h3 className="font-display font-semibold text-sm mb-4" style={{ color: "#E8EAF0" }}>Agent Performance</h3>
          <table className="w-full text-xs">
            <thead>
              <tr style={{ borderBottom: "1px solid #2A3A5C" }}>
                {["Agent", "Sales", "Active Leads", "Revenue", "Performance"].map((h) => (
                  <th key={h} className="text-left py-2 px-3 font-semibold" style={{ color: "#6B7A99" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {agents.map((agent) => {
                const perf = Math.min((agent.revenue / 70_000_000) * 100, 100);
                return (
                  <tr key={agent.id} style={{ borderBottom: "1px solid #2A3A5C" }}>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-[#4F8EF7] text-white text-[10px] font-bold flex items-center justify-center">{agent.name.charAt(0)}</div>
                        <span style={{ color: "#E8EAF0" }}>{agent.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3" style={{ color: "#A0AABF" }}>{agent.sales}</td>
                    <td className="py-3 px-3" style={{ color: "#A0AABF" }}>{agent.activeLeads}</td>
                    <td className="py-3 px-3 font-semibold" style={{ color: "#4ADE80" }}>{formatPeso(agent.revenue)}</td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 rounded-full" style={{ background: "#2A3A5C" }}>
                          <div className="h-full rounded-full" style={{ width: `${perf}%`, background: "#4F8EF7" }} />
                        </div>
                        <span style={{ color: "#A0AABF" }}>{perf.toFixed(0)}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

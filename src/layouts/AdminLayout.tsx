import { useState } from "react";
import { Link, Outlet, useLocation, useNavigate, useOutletContext } from "react-router";
import { useAuth } from "../context/AuthContext";
import Toast from "../components/Toast";

export type AdminOutletContext = { showToast: (msg: string) => void };
export const useAdminToast = () => useOutletContext<AdminOutletContext>();

const NAV_ITEMS = [
  { label: "Dashboard", to: "/admin", icon: "⊞", exact: true },
  { label: "Inventory", to: "/admin/inventory", icon: "🏠" },
  { label: "Customers", to: "/admin/customers", icon: "👥" },
  { label: "Reservations", to: "/admin/reservations", icon: "📋" },
  { label: "Sales", to: "/admin/sales", icon: "📈" },
  { label: "Transactions", to: "/admin/transactions", icon: "💰" },
  { label: "Agents", to: "/admin/agents", icon: "🤝" },
  { label: "Agent Inbox", to: "/admin/inbox", icon: "✉" },
  { label: "CRM", to: "/admin/crm", icon: "🎯" },
  { label: "Reports & Analytics", to: "/admin/reports", icon: "📊" },
  { label: "Settings", to: "/admin/settings", icon: "⚙" },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showReturnToast, setShowReturnToast] = useState(false);
  const [confirmReturn, setConfirmReturn] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const isActive = (to: string, exact?: boolean) =>
    exact ? location.pathname === to : location.pathname.startsWith(to);

  function handleReturnToPublic() {
    setConfirmReturn(false);
    setShowReturnToast(true);
    setTimeout(() => { navigate("/"); }, 2000);
  }

  return (
    <div className="admin-theme min-h-screen flex bg-[var(--background)]" style={{ "--primary": "#4F8EF7", "--primary-foreground": "#fff", "--background": "#0F1629", "--foreground": "#E8EAF0", "--card": "#1A2340", "--card-foreground": "#E8EAF0", "--secondary": "#1E2D4A", "--secondary-foreground": "#A0AABF", "--muted": "#1A2340", "--muted-foreground": "#6B7A99", "--border": "#2A3A5C" } as React.CSSProperties}>
      {/* Mobile overlay */}
      {sidebarOpen && <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 h-full w-60 flex-col flex z-50 transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
        style={{ background: "#0B1120", borderRight: "1px solid #2A3A5C" }}>
        <div className="p-4 border-b border-[#2A3A5C]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#4F8EF7] flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
            </div>
            <div>
              <p className="text-xs font-bold text-white leading-tight">ECE Properties</p>
              <p className="text-[10px] text-[#6B7A99]">Admin Console</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 overflow-y-auto">
          {NAV_ITEMS.map((item) => (
            <Link key={item.to} to={item.to} onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm mb-0.5 transition-all ${isActive(item.to, item.exact) ? "bg-[#4F8EF7]/20 text-[#4F8EF7] font-semibold" : "text-[#A0AABF] hover:bg-[#1A2340] hover:text-white"}`}>
              <span className="text-base w-5 text-center">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="p-3 border-t border-[#2A3A5C]">
          <button onClick={() => setConfirmReturn(true)} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-[#6B7A99] hover:bg-[#1A2340] hover:text-white transition-colors">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>
            Back to Public Site
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col lg:ml-60">
        {/* Topbar */}
        <header className="h-14 flex items-center justify-between px-4 border-b" style={{ background: "#0B1120", borderColor: "#2A3A5C" }}>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="lg:hidden w-8 h-8 flex items-center justify-center rounded text-[#A0AABF] hover:text-white">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-end">
              <span className="text-xs font-semibold text-[#E8EAF0]">{user?.name ?? "Kerwin Noha"}</span>
              <span className="text-[10px] text-[#4F8EF7] capitalize">{user?.role === "admin" || !user?.role ? "CEO / Admin" : user.role}</span>
            </div>
            <div className="w-8 h-8 rounded-full bg-[#4F8EF7] text-white text-sm font-bold flex items-center justify-center">
              {(user?.name ?? "K").charAt(0)}
            </div>
            <button onClick={() => { logout(); navigate("/"); }} className="text-xs text-[#6B7A99] hover:text-[#EF4444] transition-colors px-2 py-1 rounded hover:bg-[#1A2340]">Logout</button>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-5 page-enter">
          <Outlet context={{ showToast: (msg: string) => setToast(msg) }} />
        </main>
      </div>
      {toast && <Toast message={toast} onDismiss={() => setToast(null)} />}

      {/* Return to public confirmation */}
      {confirmReturn && (
        <div className="fixed inset-0 bg-black/60 z-[60] flex items-center justify-center p-4">
          <div className="bg-[#1A2340] border border-[#2A3A5C] rounded-xl p-6 max-w-sm w-full shadow-2xl">
            <h3 className="font-semibold text-white mb-2">Return to Public Site?</h3>
            <p className="text-sm text-[#A0AABF] mb-4">You will be taken to the customer-facing site. Your admin session will remain active.</p>
            <div className="flex gap-2">
              <button onClick={handleReturnToPublic} className="flex-1 py-2 bg-[#4F8EF7] text-white text-sm font-semibold rounded-lg hover:opacity-90 transition-opacity">Confirm</button>
              <button onClick={() => setConfirmReturn(false)} className="flex-1 py-2 border border-[#2A3A5C] text-[#A0AABF] text-sm rounded-lg hover:bg-[#1E2D4A] transition-colors">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {showReturnToast && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[100] bg-[#D1FAE5] text-[#065F46] border border-[#059669] px-5 py-3 rounded-lg shadow-lg text-sm font-medium">
          ✓ Returned to public view
        </div>
      )}
    </div>
  );
}

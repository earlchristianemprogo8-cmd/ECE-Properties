import { useState, useRef, useEffect } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import Toast from "../components/Toast";

function NotificationBell() {
  const [open, setOpen] = useState(false);
  const notifications = [
    { id: 1, text: "Your reservation ECE-RES-2024-001 was confirmed.", time: "2h ago", read: false },
    { id: 2, text: "Payment reminder: balance due on Oct 15.", time: "1d ago", read: true },
  ];
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} className="relative w-9 h-9 flex items-center justify-center rounded-lg hover:bg-[var(--muted)] transition-colors">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-[var(--primary)] text-white text-[9px] font-bold rounded-full flex items-center justify-center">{unread}</span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 top-11 w-72 bg-white border border-[var(--border)] rounded-xl shadow-xl z-50">
          <div className="p-3 border-b border-[var(--border)]">
            <span className="text-sm font-semibold">Notifications</span>
          </div>
          {notifications.map((n) => (
            <div key={n.id} className={`p-3 text-sm border-b border-[var(--border)] last:border-0 ${!n.read ? "bg-amber-50" : ""}`}>
              <p className={`${!n.read ? "font-medium" : "text-[var(--muted-foreground)]"}`}>{n.text}</p>
              <p className="text-xs text-[var(--muted-foreground)] mt-0.5">{n.time}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function AccountMenu({ user, logout }: { user: NonNullable<ReturnType<typeof useAuth>["user"]>; logout: () => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handler = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)} className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-[var(--muted)] transition-colors">
        <div className="w-8 h-8 rounded-full bg-[var(--primary)] text-white text-sm font-bold flex items-center justify-center">
          {user.name.charAt(0)}
        </div>
        <span className="text-sm font-medium hidden sm:block">{user.name.split(" ")[0]}</span>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor"><path d="M6 8L1 3h10z"/></svg>
      </button>
      {open && (
        <div className="absolute right-0 top-11 w-48 bg-white border border-[var(--border)] rounded-xl shadow-xl z-50 overflow-hidden">
          {[
            { label: "My Dashboard", to: "/dashboard" },
            { label: "My Profile", to: "/profile" },
            { label: "My Reservations", to: "/reservations" },
          ].map((item) => (
            <Link key={item.to} to={item.to} onClick={() => setOpen(false)} className="block px-4 py-2.5 text-sm hover:bg-[var(--muted)] transition-colors">
              {item.label}
            </Link>
          ))}
          <div className="border-t border-[var(--border)]" />
          <button onClick={() => { logout(); navigate("/"); setOpen(false); }} className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors">
            Logout
          </button>
        </div>
      )}
    </div>
  );
}

function MobileDrawer({ open, onClose, user, logout }: { open: boolean; onClose: () => void; user: ReturnType<typeof useAuth>["user"]; logout: () => void }) {
  const navigate = useNavigate();
  const navLinks = [
    { label: "Home", to: "/" },
    { label: "Properties", to: "/properties" },
    { label: "About Us", to: "/about" },
    { label: "Contact", to: "/contact" },
  ];
  return (
    <>
      {open && <div className="fixed inset-0 bg-black/40 z-40 md:hidden" onClick={onClose} />}
      <div className={`fixed top-0 right-0 h-full w-72 bg-white z-50 shadow-2xl flex flex-col transition-transform duration-300 md:hidden ${open ? "translate-x-0" : "translate-x-full"}`}>
        <div className="flex items-center justify-between p-5 border-b border-[var(--border)]">
          <span className="font-display font-bold text-lg text-[var(--primary)]">ECE Properties</span>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[var(--muted)]">✕</button>
        </div>
        <nav className="flex-1 overflow-y-auto p-4">
          {navLinks.map((l) => (
            <Link key={l.to} to={l.to} onClick={onClose} className="block px-4 py-3 rounded-lg text-sm font-medium hover:bg-[var(--muted)] mb-1 transition-colors">{l.label}</Link>
          ))}
          {user && (
            <>
              <div className="my-3 border-t border-[var(--border)]" />
              {[{ label: "My Dashboard", to: "/dashboard" }, { label: "My Profile", to: "/profile" }, { label: "My Reservations", to: "/reservations" }].map((l) => (
                <Link key={l.to} to={l.to} onClick={onClose} className="block px-4 py-3 rounded-lg text-sm hover:bg-[var(--muted)] mb-1 transition-colors">{l.label}</Link>
              ))}
            </>
          )}
        </nav>
        <div className="p-4 border-t border-[var(--border)] flex flex-col gap-2">
          {user ? (
            <button onClick={() => { logout(); navigate("/"); onClose(); }} className="w-full py-2.5 rounded-lg border border-red-200 text-red-600 text-sm font-medium hover:bg-red-50 transition-colors">
              Logout
            </button>
          ) : (
            <>
              <Link to="/register" onClick={onClose} className="w-full py-2.5 rounded-lg bg-[var(--primary)] text-white text-sm font-semibold text-center hover:opacity-90 transition-opacity">Register</Link>
              <Link to="/login" onClick={onClose} className="w-full py-2.5 rounded-lg border border-[var(--border)] text-sm font-medium text-center hover:bg-[var(--muted)] transition-colors">Login</Link>
            </>
          )}
        </div>
      </div>
    </>
  );
}

export default function PublicLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const navLinks = [
    { label: "Home", to: "/" },
    { label: "Properties", to: "/properties" },
    { label: "About Us", to: "/about" },
    { label: "Contact", to: "/contact" },
  ];

  const isActive = (to: string) => to === "/" ? location.pathname === "/" : location.pathname.startsWith(to);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)]">
      {/* Navbar */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            <div className="w-8 h-8 rounded-lg bg-[var(--primary)] flex items-center justify-center">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="white"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22" fill="white"/></svg>
            </div>
            <span className="font-display font-bold text-lg text-[var(--foreground)] hidden sm:block">ECE Properties</span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((l) => (
              <Link key={l.to} to={l.to} className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${isActive(l.to) ? "text-[var(--primary)] bg-amber-50 font-semibold" : "text-[var(--foreground)] hover:bg-[var(--muted)]"}`}>
                {l.label}
              </Link>
            ))}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            {user ? (
              <>
                {user.role === "customer" && (
                  <Link to="/reservations/new" className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-[var(--primary)] text-white text-sm font-semibold rounded-lg hover:opacity-90 transition-opacity">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                    New Reservation
                  </Link>
                )}
                <NotificationBell />
                <AccountMenu user={user} logout={logout} />
              </>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link to="/login" className="px-4 py-1.5 text-sm font-medium text-[var(--foreground)] border border-[var(--border)] rounded-lg hover:bg-[var(--muted)] transition-colors">Login</Link>
                <Link to="/register" className="px-4 py-1.5 text-sm font-semibold bg-[var(--primary)] text-white rounded-lg hover:opacity-90 transition-opacity">Register</Link>
              </div>
            )}
            <button onClick={() => setMobileOpen(true)} className="md:hidden w-9 h-9 flex items-center justify-center rounded-lg hover:bg-[var(--muted)] transition-colors">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
            </button>
          </div>
        </div>
      </header>

      <MobileDrawer open={mobileOpen} onClose={() => setMobileOpen(false)} user={user} logout={logout} />

      {/* Page content */}
      <main className="flex-1 page-enter">
        <Outlet context={{ showToast: setToast }} />
      </main>

      {/* Footer */}
      <footer className="bg-[#1C1A17] text-white mt-auto">
        <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--primary)] flex items-center justify-center">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
              </div>
              <span className="font-display font-bold text-lg">ECE Properties</span>
            </div>
            <p className="text-sm text-white/60 leading-relaxed max-w-xs">Building communities across the Philippines. Your trusted partner in finding the perfect home.</p>
            <div className="flex gap-3 mt-4">
              {["Facebook", "Instagram", "LinkedIn"].map((s) => (
                <button key={s} className="w-8 h-8 rounded-full bg-white/10 hover:bg-[var(--primary)] text-xs transition-colors flex items-center justify-center">{s.charAt(0)}</button>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-sm font-semibold mb-3">Quick Links</h4>
            {[{ label: "Properties", to: "/properties" }, { label: "About Us", to: "/about" }, { label: "Contact", to: "/contact" }].map((l) => (
              <Link key={l.to} to={l.to} className="block text-sm text-white/60 hover:text-[var(--primary)] mb-2 transition-colors">{l.label}</Link>
            ))}
          </div>
          <div>
            <h4 className="text-sm font-semibold mb-3">Contact</h4>
            <p className="text-sm text-white/60 leading-relaxed">Unit 5, ECE Bldg., Commonwealth Ave., Quezon City</p>
            <p className="text-sm text-white/60 mt-2">+63 2 8123 4567</p>
            <p className="text-sm text-white/60">info@eceproperties.ph</p>
          </div>
        </div>
        <div className="border-t border-white/10 max-w-7xl mx-auto px-6 py-4 flex items-center justify-between text-xs text-white/40">
          <span>© 2024 ECE Properties. All rights reserved.</span>
          <Link to="/admin/login" className="hover:text-white/60 transition-colors">Staff / Admin Login</Link>
        </div>
      </footer>

      {toast && <Toast message={toast} onDismiss={() => setToast(null)} />}
    </div>
  );
}

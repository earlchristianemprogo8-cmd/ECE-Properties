import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { useAuth } from "../../context/AuthContext";
import type { UserRole } from "../../context/AuthContext";

export default function AdminLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("admin");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { setError("Please fill in all fields."); return; }
    setLoading(true);
    try {
      await login(email, password, role);
      navigate("/admin");
    } catch {
      setError("Invalid credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: "#0F1629" }}>
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-[#4F8EF7] flex items-center justify-center mx-auto mb-3">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="white"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
          </div>
          <h1 className="font-display text-xl font-bold text-white">ECE Properties</h1>
          <p className="text-sm font-medium" style={{ color: "#4F8EF7" }}>Admin Console</p>
        </div>

        <div className="rounded-xl p-6 border" style={{ background: "#1A2340", borderColor: "#2A3A5C" }}>
          <h2 className="font-display text-lg font-semibold text-white mb-5">Staff Sign In</h2>

          {error && (
            <div className="mb-4 px-3 py-2.5 bg-red-900/30 border border-red-500/40 rounded-lg text-sm text-red-300">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-semibold mb-1 block" style={{ color: "#A0AABF" }}>Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@eceproperties.ph"
                style={{ background: "#0F1629", borderColor: "#2A3A5C", color: "#E8EAF0" }}
                className="w-full text-sm border rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 placeholder-[#6B7A99]"
                onFocus={(e) => e.target.style.borderColor = "#4F8EF7"}
                onBlur={(e) => e.target.style.borderColor = "#2A3A5C"} />
            </div>
            <div>
              <label className="text-xs font-semibold mb-1 block" style={{ color: "#A0AABF" }}>Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                style={{ background: "#0F1629", borderColor: "#2A3A5C", color: "#E8EAF0" }}
                className="w-full text-sm border rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 placeholder-[#6B7A99]"
                onFocus={(e) => e.target.style.borderColor = "#4F8EF7"}
                onBlur={(e) => e.target.style.borderColor = "#2A3A5C"} />
            </div>
            <div>
              <label className="text-xs font-semibold mb-1 block" style={{ color: "#A0AABF" }}>Role</label>
              <select value={role} onChange={(e) => setRole(e.target.value as UserRole)}
                style={{ background: "#0F1629", borderColor: "#2A3A5C", color: "#E8EAF0" }}
                className="w-full text-sm border rounded-lg px-3 py-2.5 focus:outline-none">
                <option value="admin">Admin</option>
                <option value="staff">Staff</option>
                <option value="sysadmin">System Administrator</option>
              </select>
            </div>
            <button type="submit" disabled={loading}
              className="w-full py-2.5 font-semibold rounded-lg text-sm text-white transition-opacity disabled:opacity-60"
              style={{ background: "#4F8EF7" }}>
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="text-xs text-center mt-4" style={{ color: "#6B7A99" }}>Demo: any email + password</p>
        </div>

        <p className="text-center mt-5 text-xs" style={{ color: "#6B7A99" }}>
          <Link to="/" className="hover:text-white transition-colors">← Back to public site</Link>
        </p>
      </div>
    </div>
  );
}

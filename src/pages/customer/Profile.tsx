import { useState } from "react";
import { useAuth } from "../../context/AuthContext";

export default function Profile() {
  const { user } = useAuth();
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    name: user?.name ?? "",
    email: user?.email ?? "",
    phone: user?.phone ?? "",
    address: user?.address ?? "",
  });

  const handleSave = async () => {
    await new Promise((r) => setTimeout(r, 600));
    setSaved(true);
    setEditing(false);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <div className="flex items-start justify-between mb-8">
        <h1 className="font-display text-3xl font-bold">My Profile</h1>
        {!editing && (
          <button onClick={() => setEditing(true)} className="px-4 py-2 border border-[var(--border)] text-sm font-medium rounded-lg hover:bg-[var(--muted)] transition-colors">
            Edit Profile
          </button>
        )}
      </div>

      {saved && (
        <div className="mb-6 px-4 py-3 bg-[#D1FAE5] border border-[#059669] rounded-lg text-sm text-[#065F46] font-medium">
          ✓ Profile updated successfully
        </div>
      )}

      {/* Avatar section */}
      <div className="bg-white border border-[var(--border)] rounded-xl p-6 mb-5">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-full bg-[var(--primary)] text-white text-3xl font-bold flex items-center justify-center flex-shrink-0">
            {(user?.name ?? "U").charAt(0)}
          </div>
          <div>
            <h2 className="font-display font-semibold text-xl">{user?.name}</h2>
            <p className="text-sm text-[var(--muted-foreground)]">{user?.email}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className={`px-2 py-0.5 text-xs rounded-full font-semibold ${user?.idVerified ? "bg-[#D1FAE5] text-[#065F46]" : "bg-[#FEF3C7] text-[#92400E]"}`}>
                {user?.idVerified ? "✓ ID Verified" : "⚠ ID Unverified"}
              </span>
              <span className="text-xs text-[var(--muted-foreground)] capitalize">{user?.role} account</span>
            </div>
          </div>
        </div>
      </div>

      {/* Personal info */}
      <div className="bg-white border border-[var(--border)] rounded-xl p-6 mb-5">
        <h3 className="font-display font-semibold mb-4">Personal Information</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { label: "Full Name", field: "name" as const, placeholder: "Maria Santos" },
            { label: "Email Address", field: "email" as const, placeholder: "maria@example.com", type: "email" },
            { label: "Mobile Number", field: "phone" as const, placeholder: "+63 917 123 4567" },
            { label: "Home Address", field: "address" as const, placeholder: "Street, City, Province" },
          ].map((item) => (
            <div key={item.field} className={item.field === "address" ? "sm:col-span-2" : ""}>
              <label className="text-xs font-semibold mb-1 block">{item.label}</label>
              {editing ? (
                <input type={item.type ?? "text"} value={form[item.field]} onChange={(e) => setForm({ ...form, [item.field]: e.target.value })}
                  placeholder={item.placeholder}
                  className="w-full text-sm border border-[var(--border)] rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-all" />
              ) : (
                <p className="text-sm py-2.5 px-3 bg-[var(--secondary)] rounded-lg">{form[item.field] || <span className="text-[var(--muted-foreground)]">Not set</span>}</p>
              )}
            </div>
          ))}
        </div>
        {editing && (
          <div className="flex gap-2 mt-5">
            <button onClick={handleSave} className="px-6 py-2.5 bg-[var(--primary)] text-white font-semibold text-sm rounded-lg hover:opacity-90 transition-opacity">Save Changes</button>
            <button onClick={() => setEditing(false)} className="px-6 py-2.5 border border-[var(--border)] text-sm font-medium rounded-lg hover:bg-[var(--muted)] transition-colors">Cancel</button>
          </div>
        )}
      </div>

      {/* Security */}
      <div className="bg-white border border-[var(--border)] rounded-xl p-6 mb-5">
        <h3 className="font-display font-semibold mb-4">Security</h3>
        <div className="flex items-center justify-between py-3 border-b border-[var(--border)]">
          <div>
            <p className="text-sm font-medium">Password</p>
            <p className="text-xs text-[var(--muted-foreground)]">Last changed 3 months ago</p>
          </div>
          <button className="text-sm text-[var(--primary)] hover:underline font-medium">Change Password</button>
        </div>
        <div className="flex items-center justify-between py-3">
          <div>
            <p className="text-sm font-medium">Two-Factor Authentication</p>
            <p className="text-xs text-[var(--muted-foreground)]">Not enabled</p>
          </div>
          <button className="text-sm text-[var(--primary)] hover:underline font-medium">Enable</button>
        </div>
      </div>

      {/* ID Verification */}
      <div className="bg-white border border-[var(--border)] rounded-xl p-6">
        <h3 className="font-display font-semibold mb-4">Identity Verification</h3>
        <div className={`flex items-center gap-3 p-4 rounded-xl ${user?.idVerified ? "bg-[#D1FAE5] border border-[#059669]" : "bg-[#FEF3C7] border border-[#F59E0B]"}`}>
          <span className="text-2xl">{user?.idVerified ? "✅" : "⚠️"}</span>
          <div>
            <p className="font-semibold text-sm">{user?.idVerified ? "Identity Verified" : "ID Verification Required"}</p>
            <p className="text-xs mt-0.5">{user?.idVerified ? "Your Philippine Passport has been verified. Valid until Dec 2028." : "Upload a valid government-issued ID to unlock property reservations."}</p>
          </div>
          {!user?.idVerified && (
            <button className="ml-auto px-4 py-2 bg-[#F59E0B] text-white text-xs font-semibold rounded-lg hover:opacity-90 flex-shrink-0">Upload ID</button>
          )}
        </div>
      </div>
    </div>
  );
}

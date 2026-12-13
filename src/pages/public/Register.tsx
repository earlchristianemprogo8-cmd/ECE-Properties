import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { useAuth } from "../../context/AuthContext";

const STEPS = ["Account", "Personal Info", "Verification", "Complete"];

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnTo = searchParams.get("redirect");
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    email: "", password: "", confirmPassword: "",
    firstName: "", lastName: "", mobile: "", birthdate: "",
    address: "", city: "", province: "",
    idType: "", idNumber: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const update = (field: string, value: string) => {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => ({ ...e, [field]: "" }));
  };

  const validateStep = () => {
    const e: Record<string, string> = {};
    if (step === 0) {
      if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) e.email = "Valid email required";
      if (form.password.length < 8) e.password = "Password must be at least 8 characters";
      if (form.password !== form.confirmPassword) e.confirmPassword = "Passwords do not match";
    }
    if (step === 1) {
      if (!form.firstName.trim()) e.firstName = "Required";
      if (!form.lastName.trim()) e.lastName = "Required";
      if (!form.mobile.trim()) e.mobile = "Required";
    }
    if (step === 2) {
      if (!form.idType) e.idType = "Required";
      if (!form.idNumber.trim()) e.idNumber = "Required";
    }
    return e;
  };

  const handleNext = async () => {
    const errs = validateStep();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    if (step < 3) {
      if (step === 2) {
        setLoading(true);
        await login(form.email, form.password, "customer");
        setLoading(false);
      }
      setStep(step + 1);
    }
  };

  if (step === 3) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-6 py-12">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 mx-auto rounded-full bg-[#D1FAE5] flex items-center justify-center text-3xl mb-6">✓</div>
          <h1 className="font-display text-3xl font-bold mb-2">Welcome to ECE Properties!</h1>
          <p className="text-[var(--muted-foreground)] text-sm mb-6">Your account has been created. You can now browse properties and make reservations.</p>
          {returnTo?.startsWith("/") && (
            <button onClick={() => navigate(returnTo)} className="mb-3 w-full px-6 py-2.5 bg-[var(--accent)] text-white font-semibold rounded-lg hover:opacity-90 text-sm">Return to the house you were viewing</button>
          )}
          <div className="flex gap-3 justify-center">
            <button onClick={() => navigate("/properties")} className="px-6 py-2.5 bg-[var(--primary)] text-white font-semibold rounded-lg hover:opacity-90 text-sm">Browse Properties</button>
            <button onClick={() => navigate("/dashboard")} className="px-6 py-2.5 border border-[var(--border)] text-sm font-medium rounded-lg hover:bg-[var(--muted)]">Go to Dashboard</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex">
      <div className="hidden lg:block lg:w-2/5 relative overflow-hidden">
        <img src="https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=900&h=1000&fit=crop&auto=format" alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/50 to-transparent" />
        <div className="absolute bottom-12 left-10 text-white">
          <h2 className="font-display text-3xl font-bold mb-2">Start Your Journey</h2>
          <p className="text-white/80 text-sm max-w-xs">Register today and take the first step toward owning your dream home in the Philippines.</p>
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <Link to="/" className="flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-lg bg-[var(--primary)] flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
            </div>
            <span className="font-display font-bold text-lg">ECE Properties</span>
          </Link>
          <h1 className="font-display text-2xl font-bold mb-1">Create your account</h1>
          <p className="text-[var(--muted-foreground)] text-sm mb-6">
            Already have an account?{" "}
            <Link to="/login" className="text-[var(--primary)] hover:underline font-medium">Sign in</Link>
          </p>

          {/* Progress */}
          <div className="flex items-center mb-8">
            {STEPS.map((s, i) => (
              <div key={s} className="flex items-center flex-1 last:flex-none">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${i < step ? "bg-[var(--accent)] text-white" : i === step ? "bg-[var(--primary)] text-white" : "bg-[var(--muted)] text-[var(--muted-foreground)]"}`}>
                  {i < step ? "✓" : i + 1}
                </div>
                <span className={`text-xs ml-1 hidden sm:block ${i === step ? "text-[var(--primary)] font-semibold" : "text-[var(--muted-foreground)]"}`}>{s}</span>
                {i < STEPS.length - 1 && <div className={`flex-1 h-0.5 mx-2 ${i < step ? "bg-[var(--accent)]" : "bg-[var(--border)]"}`} />}
              </div>
            ))}
          </div>

          {/* Step 0: Account */}
          {step === 0 && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold mb-1 block">Email Address *</label>
                <input type="email" value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="maria@example.com"
                  className={`w-full text-sm border rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent ${errors.email ? "border-red-400" : "border-[var(--border)]"}`} />
                {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
              </div>
              <div>
                <label className="text-xs font-semibold mb-1 block">Password *</label>
                <input type="password" value={form.password} onChange={(e) => update("password", e.target.value)} placeholder="Minimum 8 characters"
                  className={`w-full text-sm border rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent ${errors.password ? "border-red-400" : "border-[var(--border)]"}`} />
                {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
              </div>
              <div>
                <label className="text-xs font-semibold mb-1 block">Confirm Password *</label>
                <input type="password" value={form.confirmPassword} onChange={(e) => update("confirmPassword", e.target.value)} placeholder="Re-enter password"
                  className={`w-full text-sm border rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent ${errors.confirmPassword ? "border-red-400" : "border-[var(--border)]"}`} />
                {errors.confirmPassword && <p className="text-xs text-red-500 mt-1">{errors.confirmPassword}</p>}
              </div>
            </div>
          )}

          {/* Step 1: Personal Info */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold mb-1 block">First Name *</label>
                  <input value={form.firstName} onChange={(e) => update("firstName", e.target.value)} placeholder="Maria"
                    className={`w-full text-sm border rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent ${errors.firstName ? "border-red-400" : "border-[var(--border)]"}`} />
                  {errors.firstName && <p className="text-xs text-red-500 mt-1">{errors.firstName}</p>}
                </div>
                <div>
                  <label className="text-xs font-semibold mb-1 block">Last Name *</label>
                  <input value={form.lastName} onChange={(e) => update("lastName", e.target.value)} placeholder="Santos"
                    className={`w-full text-sm border rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent ${errors.lastName ? "border-red-400" : "border-[var(--border)]"}`} />
                  {errors.lastName && <p className="text-xs text-red-500 mt-1">{errors.lastName}</p>}
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold mb-1 block">Mobile Number *</label>
                <input value={form.mobile} onChange={(e) => update("mobile", e.target.value)} placeholder="+63 917 123 4567"
                  className={`w-full text-sm border rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent ${errors.mobile ? "border-red-400" : "border-[var(--border)]"}`} />
                {errors.mobile && <p className="text-xs text-red-500 mt-1">{errors.mobile}</p>}
              </div>
              <div>
                <label className="text-xs font-semibold mb-1 block">Date of Birth</label>
                <input type="date" value={form.birthdate} onChange={(e) => update("birthdate", e.target.value)}
                  className="w-full text-sm border border-[var(--border)] rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent" />
              </div>
              <div>
                <label className="text-xs font-semibold mb-1 block">Home Address</label>
                <input value={form.address} onChange={(e) => update("address", e.target.value)} placeholder="Street address"
                  className="w-full text-sm border border-[var(--border)] rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold mb-1 block">City</label>
                  <input value={form.city} onChange={(e) => update("city", e.target.value)} placeholder="Quezon City"
                    className="w-full text-sm border border-[var(--border)] rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent" />
                </div>
                <div>
                  <label className="text-xs font-semibold mb-1 block">Province</label>
                  <input value={form.province} onChange={(e) => update("province", e.target.value)} placeholder="Metro Manila"
                    className="w-full text-sm border border-[var(--border)] rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent" />
                </div>
              </div>
            </div>
          )}

          {/* Step 2: ID Verification */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
                <p className="font-semibold mb-1">Identity Verification Required</p>
                <p className="text-xs leading-relaxed">A valid government-issued ID is required for property reservation. This helps us verify your identity and protect your transactions.</p>
              </div>
              <div>
                <label className="text-xs font-semibold mb-1 block">ID Type *</label>
                <select value={form.idType} onChange={(e) => update("idType", e.target.value)}
                  className={`w-full text-sm border rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent ${errors.idType ? "border-red-400" : "border-[var(--border)]"}`}>
                  <option value="">Select ID type...</option>
                  {["Philippine Passport", "SSS ID", "PhilSys ID (National ID)", "Driver's License", "PRC License", "UMID", "Voter's ID"].map((id) => <option key={id}>{id}</option>)}
                </select>
                {errors.idType && <p className="text-xs text-red-500 mt-1">{errors.idType}</p>}
              </div>
              <div>
                <label className="text-xs font-semibold mb-1 block">ID Number *</label>
                <input value={form.idNumber} onChange={(e) => update("idNumber", e.target.value)} placeholder="Enter ID number"
                  className={`w-full text-sm border rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent ${errors.idNumber ? "border-red-400" : "border-[var(--border)]"}`} />
                {errors.idNumber && <p className="text-xs text-red-500 mt-1">{errors.idNumber}</p>}
              </div>
              <div className="border-2 border-dashed border-[var(--border)] rounded-xl p-6 text-center cursor-pointer hover:border-[var(--primary)] hover:bg-amber-50 transition-all">
                <p className="text-2xl mb-2">📁</p>
                <p className="text-sm font-medium">Upload ID Photo</p>
                <p className="text-xs text-[var(--muted-foreground)]">JPG or PNG, max 5MB</p>
              </div>
            </div>
          )}

          <div className="flex gap-3 mt-8">
            {step > 0 && (
              <button onClick={() => setStep(step - 1)} className="px-5 py-2.5 border border-[var(--border)] text-sm font-medium rounded-lg hover:bg-[var(--muted)] transition-colors">Back</button>
            )}
            <button onClick={handleNext} disabled={loading}
              className="flex-1 py-2.5 bg-[var(--primary)] text-white font-semibold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-60 text-sm">
              {loading ? "Creating account..." : step === 2 ? "Create Account" : "Continue"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

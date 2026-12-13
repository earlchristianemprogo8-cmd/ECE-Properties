import { useState } from "react";
import { Link } from "react-router";

const SUBJECTS = ["General Inquiry", "Property Inquiry", "Reservation Support", "Payment Concern", "Careers", "Other"];

const FAQS = [
  { q: "How do I reserve a property?", a: "Register an account, browse our available properties, and click 'Reserve Now' on any listing. You'll be guided through our 4-step reservation wizard. A ₱50,000 reservation fee is required to secure your unit." },
  { q: "What financing options are available?", a: "We accept Pag-IBIG Fund financing, bank loans (BDO, BPI, Metrobank), and in-house financing. Our sales team will help you determine the best option based on your income and preferences." },
  { q: "How do I check my payment status?", a: "Log into your ECE Properties account, navigate to 'My Reservations', and select your reservation to view your payment history, remaining balance, and next due dates." },
];

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", mobile: "", subject: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Full name is required";
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) e.email = "Valid email required";
    if (!form.mobile.trim()) e.mobile = "Mobile number is required";
    if (!form.subject) e.subject = "Please select a subject";
    if (!form.message.trim()) e.message = "Message is required";
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1000));
    setLoading(false);
    setSubmitted(true);
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative h-56 flex items-center overflow-hidden">
        <img src="https://images.unsplash.com/photo-1497366216548-37526070297c?w=1600&h=500&fit=crop&auto=format" alt="Contact ECE Properties" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/55" />
        <div className="relative max-w-7xl mx-auto px-6">
          <h1 className="font-display text-4xl font-bold text-white">We&apos;re Here to Help</h1>
          <p className="text-white/80 text-sm mt-2">Our team is ready to assist you with any inquiries.</p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Contact Form */}
          <div className="lg:col-span-2">
            <h2 className="font-display text-2xl font-bold mb-6">Send Us a Message</h2>

            {submitted ? (
              <div className="bg-[#D1FAE5] border border-[#059669] rounded-xl p-6 text-center">
                <p className="text-3xl mb-3">✓</p>
                <h3 className="font-display font-semibold text-lg text-[#065F46] mb-1">Thank you for reaching out!</h3>
                <p className="text-[#065F46] text-sm">Our team will respond within 24 hours.</p>
                <div className="mt-5 flex gap-3 justify-center">
                  <Link to="/properties" className="px-5 py-2 bg-[#059669] text-white text-sm font-semibold rounded-lg hover:opacity-90">Browse Properties</Link>
                  <button onClick={() => { setSubmitted(false); setForm({ name: "", email: "", mobile: "", subject: "", message: "" }); }} className="px-5 py-2 border border-[#059669] text-[#065F46] text-sm font-medium rounded-lg hover:bg-[#D1FAE5]">Send Another</button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="bg-white border border-[var(--border)] rounded-xl p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-[var(--foreground)] mb-1 block">Full Name *</label>
                    <input value={form.name} onChange={(e) => { setForm({ ...form, name: e.target.value }); setErrors({ ...errors, name: "" }); }}
                      placeholder="Maria Santos"
                      className={`w-full text-sm border rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-all ${errors.name ? "border-red-400 bg-red-50" : "border-[var(--border)]"}`} />
                    {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[var(--foreground)] mb-1 block">Email *</label>
                    <input type="email" value={form.email} onChange={(e) => { setForm({ ...form, email: e.target.value }); setErrors({ ...errors, email: "" }); }}
                      placeholder="maria@email.com"
                      className={`w-full text-sm border rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-all ${errors.email ? "border-red-400 bg-red-50" : "border-[var(--border)]"}`} />
                    {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-[var(--foreground)] mb-1 block">Mobile Number *</label>
                    <input value={form.mobile} onChange={(e) => { setForm({ ...form, mobile: e.target.value }); setErrors({ ...errors, mobile: "" }); }}
                      placeholder="+63 917 123 4567"
                      className={`w-full text-sm border rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-all ${errors.mobile ? "border-red-400 bg-red-50" : "border-[var(--border)]"}`} />
                    {errors.mobile && <p className="text-xs text-red-500 mt-1">{errors.mobile}</p>}
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[var(--foreground)] mb-1 block">Subject *</label>
                    <select value={form.subject} onChange={(e) => { setForm({ ...form, subject: e.target.value }); setErrors({ ...errors, subject: "" }); }}
                      className={`w-full text-sm border rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-all ${errors.subject ? "border-red-400 bg-red-50" : "border-[var(--border)]"}`}>
                      <option value="">Select subject...</option>
                      {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
                    </select>
                    {errors.subject && <p className="text-xs text-red-500 mt-1">{errors.subject}</p>}
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[var(--foreground)] mb-1 block">Message *</label>
                  <textarea value={form.message} onChange={(e) => { setForm({ ...form, message: e.target.value }); setErrors({ ...errors, message: "" }); }}
                    rows={4} placeholder="Tell us how we can help..."
                    className={`w-full text-sm border rounded-lg px-3 py-2.5 resize-none focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition-all ${errors.message ? "border-red-400 bg-red-50" : "border-[var(--border)]"}`} />
                  {errors.message && <p className="text-xs text-red-500 mt-1">{errors.message}</p>}
                </div>
                <button type="submit" disabled={loading} className="w-full sm:w-auto px-8 py-3 bg-[var(--primary)] text-white font-semibold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-60 text-sm">
                  {loading ? "Sending..." : "Send Message"}
                </button>
              </form>
            )}
          </div>

          {/* Contact Info */}
          <div className="space-y-5">
            <div className="bg-white border border-[var(--border)] rounded-xl p-5">
              <h3 className="font-display font-semibold mb-4">Contact Information</h3>
              <div className="space-y-3 text-sm">
                {[
                  { icon: "📍", label: "Head Office", value: "Unit 5, ECE Building, Commonwealth Ave., Quezon City, Metro Manila" },
                  { icon: "📞", label: "Phone", value: "+63 2 8123 4567" },
                  { icon: "✉️", label: "Email", value: "info@eceproperties.ph" },
                  { icon: "🕐", label: "Hours", value: "Mon–Sat, 8:00 AM – 5:00 PM" },
                ].map((item) => (
                  <div key={item.label} className="flex gap-3">
                    <span className="text-base flex-shrink-0">{item.icon}</span>
                    <div>
                      <p className="text-xs text-[var(--muted-foreground)] font-medium">{item.label}</p>
                      <p className="text-[var(--foreground)]">{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-[var(--border)] rounded-xl p-5">
              <h3 className="font-display font-semibold mb-3">Project Site Offices</h3>
              <div className="space-y-3">
                {[
                  { project: "ECE Green Meadows", address: "Brgy. Manggahan, General Trias, Cavite" },
                  { project: "ECE Hillside Residences", address: "Tagaytay–Nasugbu Hwy, Tagaytay City" },
                  { project: "ECE Garden Villas", address: "National Hwy, Biñan, Laguna" },
                ].map((office) => (
                  <div key={office.project} className="flex gap-2 text-sm">
                    <span className="text-[var(--primary)] mt-0.5 text-xs">📍</span>
                    <div>
                      <p className="font-medium text-xs">{office.project}</p>
                      <p className="text-[var(--muted-foreground)] text-xs">{office.address}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Map placeholder */}
            <div className="rounded-xl overflow-hidden border border-[var(--border)] h-48 bg-[var(--muted)] flex items-center justify-center">
              <div className="text-center text-[var(--muted-foreground)]">
                <p className="text-3xl mb-1">🗺️</p>
                <p className="text-sm font-medium">Interactive Map</p>
                <p className="text-xs">Head Office + Branch Locations</p>
              </div>
            </div>
          </div>
        </div>

        {/* FAQ */}
        <div className="mt-16 max-w-3xl mx-auto">
          <h2 className="font-display text-2xl font-bold text-center mb-8">Frequently Asked Questions</h2>
          <div className="space-y-3">
            {FAQS.map((faq, i) => (
              <div key={i} className="bg-white border border-[var(--border)] rounded-xl overflow-hidden">
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-[var(--muted)] transition-colors">
                  <span className="font-medium text-sm pr-4">{faq.q}</span>
                  <span className={`text-[var(--primary)] transition-transform duration-200 ${openFaq === i ? "rotate-180" : ""}`}>▼</span>
                </button>
                {openFaq === i && (
                  <div className="px-5 pb-4 text-sm text-[var(--muted-foreground)] leading-relaxed border-t border-[var(--border)] pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

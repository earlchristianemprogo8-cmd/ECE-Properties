import { Link } from "react-router";

const STATS = [
  { value: "10+", label: "Years in Business" },
  { value: "12", label: "Completed Projects" },
  { value: "500+", label: "Happy Homeowners" },
  { value: "850+", label: "Total Units Delivered" },
];

const TEAM = [
  { name: "Kerwin Noha", position: "CEO / Admin" },
  { name: "Rene Baterbonia", position: "President & COO" },
  { name: "Roveleyn Barterbonia", position: "VP for Sales" },
  { name: "Justin Nabunturan", position: "VP for Finance" },
];

const PROJECTS = [
  { name: "ECE Green Meadows", location: "General Trias, Cavite", img: "https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?w=500&h=320&fit=crop&auto=format", filter: "ECE+Green+Meadows" },
  { name: "ECE Hillside Residences", location: "Tagaytay City", img: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=500&h=320&fit=crop&auto=format", filter: "ECE+Hillside+Residences" },
  { name: "ECE Garden Villas", location: "Biñan, Laguna", img: "https://images.unsplash.com/photo-1592595896551-12b371d546d5?w=500&h=320&fit=crop&auto=format", filter: "ECE+Garden+Villas" },
];

export default function About() {
  return (
    <div>
      {/* Hero */}
      <section className="relative h-72 sm:h-80 flex items-center overflow-hidden">
        <img src="https://images.unsplash.com/photo-1486325212027-8081e485255e?w=1600&h=600&fit=crop&auto=format" alt="ECE Properties" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/55" />
        <div className="relative max-w-7xl mx-auto px-6">
          <p className="text-[var(--primary)] text-xs font-semibold tracking-widest uppercase mb-2">About ECE Properties</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white">Building Communities,<br />Building Futures</h1>
        </div>
      </section>

      {/* Story + Mission */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          <div>
            <p className="text-[var(--primary)] text-xs font-semibold tracking-widest uppercase mb-3">Our Story</p>
            <h2 className="font-display text-3xl font-bold mb-4 leading-snug">A Decade of Building Filipino Homes</h2>
            <p className="text-[var(--muted-foreground)] text-sm leading-relaxed mb-4">
              ECE Properties was founded in 2014 by Kerwin Noha with a single vision: to make quality home ownership accessible to every Filipino family. Starting with just one project in Cavite, we have grown to deliver over 850 homes across three major developments.
            </p>
            <p className="text-[var(--muted-foreground)] text-sm leading-relaxed">
              Today, we operate three active communities — ECE Green Meadows in Cavite, ECE Hillside Residences in Tagaytay, and ECE Garden Villas in Laguna — each designed with sustainability, community, and affordability at their core.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-6">
            {[
              { title: "Our Mission", body: "To deliver high-quality, affordable homes that enrich the lives of Filipino families and build thriving communities for generations to come." },
              { title: "Our Vision", body: "To become the most trusted real estate developer in the Philippines, known for integrity, excellence, and genuine care for our homeowners." },
            ].map((item) => (
              <div key={item.title} className="bg-[var(--secondary)] rounded-xl p-6 border-l-4 border-[var(--primary)]">
                <h3 className="font-display font-semibold text-lg mb-2">{item.title}</h3>
                <p className="text-[var(--muted-foreground)] text-sm leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Milestones */}
      <section className="bg-[var(--accent)] py-16">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-white/70 text-xs font-semibold tracking-widest uppercase text-center mb-8">Our Milestones</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {STATS.map((s) => (
              <div key={s.label} className="text-center">
                <p className="font-display text-5xl font-bold text-white mb-2">{s.value}</p>
                <p className="text-white/70 text-sm font-medium">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <p className="text-[var(--primary)] text-xs font-semibold tracking-widest uppercase mb-2">The People Behind ECE</p>
          <h2 className="font-display text-3xl font-bold">Our Leadership Team</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {TEAM.map((member) => (
            <div key={member.name} className="text-center group rounded-xl border border-[var(--border)] bg-white p-5">
              <div className="w-16 h-16 mx-auto rounded-full bg-[var(--primary)]/15 text-[var(--primary)] font-display text-xl font-bold flex items-center justify-center mb-3">
                {member.name.split(" ").filter((p) => !p.endsWith(".")).map((p) => p[0]).slice(0, 2).join("")}
              </div>
              <h3 className="font-semibold text-sm">{member.name}</h3>
              <p className="text-xs text-[var(--muted-foreground)] mt-0.5">{member.position}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Our Projects */}
      <section className="bg-[var(--secondary)] py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <p className="text-[var(--primary)] text-xs font-semibold tracking-widest uppercase mb-2">Where We Build</p>
            <h2 className="font-display text-3xl font-bold">Our Projects</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PROJECTS.map((proj) => (
              <Link key={proj.name} to={`/properties?project=${proj.filter}`} className="group bg-white rounded-xl overflow-hidden border border-[var(--border)] hover:shadow-xl transition-all">
                <div className="h-48 bg-[var(--muted)]">
                  <img src={proj.img} alt={proj.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="p-4">
                  <h3 className="font-display font-semibold group-hover:text-[var(--primary)] transition-colors">{proj.name}</h3>
                  <p className="text-xs text-[var(--muted-foreground)] mt-1 flex items-center gap-1">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/></svg>
                    {proj.location}
                  </p>
                  <span className="text-xs font-semibold text-[var(--primary)] mt-2 inline-block">View Available Units →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Accreditations */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <p className="text-center text-xs font-semibold tracking-widest text-[var(--muted-foreground)] uppercase mb-8">Accredited & Partnered With</p>
        <div className="flex flex-wrap items-center justify-center gap-8">
          {["Pag-IBIG Fund", "BDO Unibank", "Bank of the Philippine Islands", "DHSUD / HLURB", "Metrobank"].map((partner) => (
            <div key={partner} className="px-5 py-3 bg-[var(--secondary)] rounded-lg text-sm font-medium text-[var(--muted-foreground)] border border-[var(--border)]">{partner}</div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[var(--primary)] py-16 text-center">
        <h2 className="font-display text-3xl font-bold text-white mb-3">Ready to Find Your Future Home?</h2>
        <p className="text-white/80 text-sm mb-8 max-w-md mx-auto">Join hundreds of Filipino families who trusted ECE Properties.</p>
        <div className="flex gap-3 justify-center">
          <Link to="/properties" className="px-7 py-3 bg-white text-[var(--primary)] font-semibold rounded-lg hover:opacity-90 transition-opacity text-sm">Browse Properties</Link>
          <Link to="/register" className="px-7 py-3 bg-white/20 text-white font-semibold rounded-lg hover:bg-white/30 transition-colors border border-white/40 text-sm">Register Now</Link>
        </div>
      </section>
    </div>
  );
}

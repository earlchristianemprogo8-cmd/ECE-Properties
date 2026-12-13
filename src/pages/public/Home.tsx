import { Link } from "react-router";
import { PROPERTIES, formatPeso } from "../../data/mockData";

const HERO_IMG = "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1600&h=900&fit=crop&auto=format";

const FEATURED = PROPERTIES.filter((p) => p.status === "Available").slice(0, 3);

const STATS = [
  { value: "10+", label: "Years in Business" },
  { value: "500+", label: "Happy Homeowners" },
  { value: "3", label: "Active Projects" },
  { value: "₱2B+", label: "Properties Sold" },
];

const PROJECTS = [
  { name: "ECE Green Meadows", location: "General Trias, Cavite", img: "https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?w=600&h=400&fit=crop&auto=format", units: "120 units", type: "House & Lot" },
  { name: "ECE Hillside Residences", location: "Tagaytay City", img: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=600&h=400&fit=crop&auto=format", units: "80 units", type: "House & Lot" },
  { name: "ECE Garden Villas", location: "Biñan, Laguna", img: "https://images.unsplash.com/photo-1592595896551-12b371d546d5?w=600&h=400&fit=crop&auto=format", units: "60 units", type: "House & Lot / Lot Only" },
];

export default function Home() {
  return (
    <div>
      {/* Hero */}
      <section className="relative min-h-[85vh] flex items-center overflow-hidden">
        <img src={HERO_IMG} alt="ECE Properties homes" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
        <div className="relative max-w-7xl mx-auto px-6 py-24">
          <p className="text-[var(--primary)] text-sm font-semibold tracking-widest uppercase mb-3">Welcome to ECE Properties</p>
          <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl text-white font-bold leading-tight max-w-2xl mb-6">
            Find Your<br /><em className="text-[var(--primary)] not-italic">Dream Home</em><br />in the Philippines
          </h1>
          <p className="text-white/80 text-lg max-w-lg mb-8 leading-relaxed">
            Trusted by over 500 families across Cavite, Laguna, and Tagaytay. Your perfect home is just a reservation away.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/properties" className="px-7 py-3.5 bg-[var(--primary)] text-white font-semibold rounded-lg hover:opacity-90 transition-opacity text-sm">
              Browse Properties
            </Link>
            <Link to="/register" className="px-7 py-3.5 bg-white/15 backdrop-blur-sm text-white font-semibold rounded-lg hover:bg-white/25 transition-colors border border-white/30 text-sm">
              Get Started Free
            </Link>
          </div>
        </div>
        {/* Stats bar */}
        <div className="absolute bottom-0 left-0 right-0 bg-white/90 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-6 py-4 grid grid-cols-2 md:grid-cols-4 gap-4 divide-x divide-[var(--border)]">
            {STATS.map((s) => (
              <div key={s.label} className="text-center px-4">
                <p className="font-display text-2xl font-bold text-[var(--primary)]">{s.value}</p>
                <p className="text-xs text-[var(--muted-foreground)] font-medium mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-[var(--primary)] text-xs font-semibold tracking-widest uppercase mb-2">Available Now</p>
            <h2 className="font-display text-3xl font-bold">Featured Properties</h2>
          </div>
          <Link to="/properties" className="text-sm font-medium text-[var(--primary)] hover:underline hidden sm:block">View all →</Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {FEATURED.map((p) => (
            <Link key={p.id} to={`/properties/${p.id}`} className="group bg-white rounded-xl overflow-hidden border border-[var(--border)] hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <div className="relative h-52 bg-[var(--muted)]">
                <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute top-3 left-3">
                  <span className="px-2.5 py-1 bg-[var(--primary)] text-white text-xs font-semibold rounded-full">{p.type}</span>
                </div>
                <div className="absolute top-3 right-3">
                  <span className="px-2.5 py-1 bg-white/90 text-green-700 text-xs font-semibold rounded-full">{p.status}</span>
                </div>
              </div>
              <div className="p-4">
                <p className="text-xs text-[var(--muted-foreground)] font-medium">{p.project}</p>
                <h3 className="font-display font-semibold text-base mt-1 mb-2 group-hover:text-[var(--primary)] transition-colors">{p.name}</h3>
                <p className="text-[var(--muted-foreground)] text-xs mb-3 flex items-center gap-1">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/></svg>
                  {p.address}
                </p>
                <div className="flex items-center gap-3 text-xs text-[var(--muted-foreground)] mb-3">
                  {p.bedrooms > 0 && <span>{p.bedrooms} BR</span>}
                  {p.bathrooms > 0 && <span>{p.bathrooms} BA</span>}
                  <span>{p.lotArea ?? p.area}sqm</span>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-[var(--border)]">
                  <p className="font-display font-bold text-[var(--primary)] text-lg">{formatPeso(p.price)}</p>
                  <span className="text-xs font-semibold text-[var(--primary)]">View Details →</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
        <div className="mt-6 text-center sm:hidden">
          <Link to="/properties" className="text-sm font-medium text-[var(--primary)] hover:underline">View all properties →</Link>
        </div>
      </section>

      {/* Projects Section */}
      <section className="bg-[var(--secondary)] py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <p className="text-[var(--primary)] text-xs font-semibold tracking-widest uppercase mb-2">Our Developments</p>
            <h2 className="font-display text-3xl font-bold">Active Projects</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PROJECTS.map((proj) => (
              <Link key={proj.name} to={`/properties?project=${encodeURIComponent(proj.name)}`}
                className="group relative overflow-hidden rounded-xl h-64 bg-[var(--muted)]">
                <img src={proj.img} alt={proj.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <p className="text-white font-display font-bold text-lg leading-tight">{proj.name}</p>
                  <p className="text-white/70 text-sm mt-1">{proj.location}</p>
                  <div className="flex gap-2 mt-2">
                    <span className="px-2 py-0.5 bg-white/20 text-white text-xs rounded-full">{proj.units}</span>
                    <span className="px-2 py-0.5 bg-white/20 text-white text-xs rounded-full">{proj.type}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-24 overflow-hidden bg-[var(--accent)]">
        <div className="absolute inset-0 opacity-10">
          <svg width="100%" height="100%"><pattern id="grid" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="1"/></pattern><rect width="100%" height="100%" fill="url(#grid)"/></svg>
        </div>
        <div className="relative max-w-3xl mx-auto text-center px-6">
          <h2 className="font-display text-4xl font-bold text-white mb-4">Ready to Find Your Dream Home?</h2>
          <p className="text-white/80 text-lg mb-8 leading-relaxed">Join hundreds of Filipino families who found their perfect home with ECE Properties. Start your reservation today.</p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link to="/properties" className="px-7 py-3.5 bg-white text-[var(--accent)] font-semibold rounded-lg hover:opacity-90 transition-opacity text-sm">
              Browse Properties
            </Link>
            <Link to="/register" className="px-7 py-3.5 bg-white/15 text-white font-semibold rounded-lg hover:bg-white/25 transition-colors border border-white/30 text-sm">
              Register Now
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

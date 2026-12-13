import { useState, useMemo } from "react";
import { Link, useSearchParams } from "react-router";
import { PROPERTIES, formatPeso } from "../../data/mockData";
import StatusBadge from "../../components/StatusBadge";
import CorridorMap from "../../components/CorridorMap";
import { availableLotCount, livePropertyStatus, subdivisionForProject, useReservationStore } from "../../data/subdivisions";

const PROJECTS = ["All Projects", "ECE Green Meadows", "ECE Hillside Residences", "ECE Garden Villas", "ECE Bacolod Bay Residences", "ECE Lacson Business Hub", "ECE Silay Commerce Center", "ECE Talisay Corporate Center"];
const TYPES = ["All Types", "House and Lot", "Lot Only", "Commercial Building", "Condominium"];
const STATUSES = ["All", "Available", "Reserved", "Sold"];

export default function Properties() {
  const reservationRevision = useReservationStore();
  const [searchParams] = useSearchParams();
  const initialProject = searchParams.get("project") ?? "All Projects";
  const initialType = searchParams.get("type") ?? "All Types";

  const [project, setProject] = useState(initialProject);
  const [type, setType] = useState(initialType);
  const [status, setStatus] = useState("All");
  const [sort, setSort] = useState("price-asc");
  const [view, setView] = useState<"grid" | "list" | "map">("grid");

  const filtered = useMemo(() => {
    let list = PROPERTIES;
    if (project !== "All Projects") list = list.filter((p) => p.project === project);
    if (type !== "All Types") list = list.filter((p) => p.type === type);
    if (status !== "All") list = list.filter((p) => livePropertyStatus(p) === status);
    if (sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [project, type, status, sort, reservationRevision]);

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold mb-1">Browse Properties</h1>
        <p className="text-[var(--muted-foreground)] text-sm">Explore {PROPERTIES.length} properties across our developments</p>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[var(--border)] rounded-xl p-4 mb-8 flex flex-wrap gap-3 items-center">
        <div className="flex-1 min-w-[160px]">
          <label className="text-xs font-medium text-[var(--muted-foreground)] mb-1 block">Project</label>
          <select value={project} onChange={(e) => setProject(e.target.value)} className="w-full text-sm border border-[var(--border)] rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent">
            {PROJECTS.map((p) => <option key={p}>{p}</option>)}
          </select>
        </div>
        <div className="flex-1 min-w-[140px]">
          <label className="text-xs font-medium text-[var(--muted-foreground)] mb-1 block">Type</label>
          <select value={type} onChange={(e) => setType(e.target.value)} className="w-full text-sm border border-[var(--border)] rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent">
            {TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div className="flex-1 min-w-[120px]">
          <label className="text-xs font-medium text-[var(--muted-foreground)] mb-1 block">Availability</label>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full text-sm border border-[var(--border)] rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent">
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div className="flex-1 min-w-[140px]">
          <label className="text-xs font-medium text-[var(--muted-foreground)] mb-1 block">Sort by</label>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="w-full text-sm border border-[var(--border)] rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent">
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
        <div className="flex gap-1 mt-4 sm:mt-0 self-end">
          <button onClick={() => setView("grid")} className={`w-9 h-9 flex items-center justify-center rounded-lg transition-colors ${view === "grid" ? "bg-[var(--primary)] text-white" : "border border-[var(--border)] hover:bg-[var(--muted)]"}`}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><rect x="0" y="0" width="6" height="6" rx="1"/><rect x="10" y="0" width="6" height="6" rx="1"/><rect x="0" y="10" width="6" height="6" rx="1"/><rect x="10" y="10" width="6" height="6" rx="1"/></svg>
          </button>
          <button onClick={() => setView("list")} className={`w-9 h-9 flex items-center justify-center rounded-lg transition-colors ${view === "list" ? "bg-[var(--primary)] text-white" : "border border-[var(--border)] hover:bg-[var(--muted)]"}`}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><line x1="0" y1="3" x2="16" y2="3"/><line x1="0" y1="8" x2="16" y2="8"/><line x1="0" y1="13" x2="16" y2="13"/></svg>
          </button>
          <button onClick={() => setView("map")} aria-label="Map view" className={`w-9 h-9 flex items-center justify-center rounded-lg transition-colors ${view === "map" ? "bg-[var(--primary)] text-white" : "border border-[var(--border)] hover:bg-[var(--muted)]"}`}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3Z"/><path d="M9 3v15M15 6v15"/></svg>
          </button>
        </div>
      </div>

      {/* Results count */}
      <p className="text-sm text-[var(--muted-foreground)] mb-5">{filtered.length} {filtered.length === 1 ? "property" : "properties"} found</p>

      {/* Grid / List */}
      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-5xl mb-4">🏠</p>
          <p className="font-semibold text-lg mb-1">No properties found</p>
          <p className="text-[var(--muted-foreground)] text-sm mb-4">Try adjusting your filters</p>
          <button onClick={() => { setProject("All Projects"); setType("All Types"); setStatus("All"); }} className="px-5 py-2 bg-[var(--primary)] text-white text-sm font-semibold rounded-lg hover:opacity-90 transition-opacity">Reset Filters</button>
        </div>
      ) : view === "map" ? (
        <div>
          <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900">
            Map View includes only properties within Silay, Talisay, and Bacolod. Listings outside the supported corridor remain available in Grid and List views.
          </div>
          <CorridorMap properties={filtered} />
        </div>
      ) : view === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((p) => (
            <Link key={p.id} to={`/properties/${p.id}`} className="group bg-white rounded-xl overflow-hidden border border-[var(--border)] hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <div className="relative h-48 bg-[var(--muted)]">
                <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute top-3 left-3"><span className="px-2.5 py-1 bg-black/60 text-white text-xs font-semibold rounded-full">{p.code}</span></div>
                <div className="absolute top-3 right-3"><StatusBadge status={livePropertyStatus(p)} size="sm" /></div>
              </div>
              <div className="p-4">
                <p className="text-xs text-[var(--muted-foreground)]">{p.project} · {p.type}</p>
                <h3 className="font-display font-semibold mt-1 mb-2 group-hover:text-[var(--primary)] transition-colors">{p.name}</h3>
                <div className="flex flex-wrap gap-2 text-xs text-[var(--muted-foreground)] mb-3">
                  {p.bedrooms > 0 && <span className="flex items-center gap-1">🛏 {p.bedrooms}</span>}
                  {p.bathrooms > 0 && <span className="flex items-center gap-1">🚿 {p.bathrooms}</span>}
                  {p.lotArea && <span>{p.lotArea}sqm lot</span>}
                  {p.pricePerSqm && <span>{formatPeso(p.pricePerSqm)}/sqm</span>}
                  {p.area > 0 && <span>{p.area}sqm floor</span>}
                </div>
                {p.type === "House and Lot" && (
                  <div className="mb-3 flex items-center justify-between rounded-lg bg-[var(--secondary)] px-3 py-2 text-xs">
                    <span className="font-semibold">Aerial Community Viewer</span>
                    <span className="text-[var(--primary)]">{subdivisionForProject(p.project) ? `${availableLotCount(subdivisionForProject(p.project)!)} lots available` : "Interactive viewer"}</span>
                  </div>
                )}
                {p.type === "Commercial Building" && (
                  <div className="mb-3 flex items-center justify-between rounded-lg bg-[var(--secondary)] px-3 py-2 text-xs">
                    <span className="font-semibold">{p.floors}-storey · {p.commercialUnits ?? 0} units</span>
                    <span className="text-[var(--primary)]">{p.parkingSlots} parking slots</span>
                  </div>
                )}
                {p.type === "Condominium" && (
                  <div className="mb-3 flex items-center justify-between rounded-lg bg-[var(--secondary)] px-3 py-2 text-xs">
                    <span className="font-semibold">Interactive 3D Tower</span>
                    <span className="text-[var(--primary)]">{p.floors} floor models</span>
                  </div>
                )}
                <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between">
                  <p className="font-display font-bold text-[var(--primary)]">{formatPeso(p.price)}</p>
                  <span className="text-xs font-semibold text-[var(--primary)]">View →</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((p) => (
            <Link key={p.id} to={`/properties/${p.id}`} className="group bg-white rounded-xl border border-[var(--border)] hover:shadow-lg transition-all duration-300 flex overflow-hidden">
              <div className="w-48 sm:w-56 flex-shrink-0 bg-[var(--muted)]">
                <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>
              <div className="flex-1 p-4 flex items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-semibold text-[var(--muted-foreground)]">{p.code}</span>
                    <StatusBadge status={livePropertyStatus(p)} size="sm" />
                  </div>
                  <h3 className="font-display font-semibold mb-1 group-hover:text-[var(--primary)] transition-colors">{p.name}</h3>
                  <p className="text-xs text-[var(--muted-foreground)]">{p.project} · {p.type}</p>
                  <div className="flex gap-3 mt-2 text-xs text-[var(--muted-foreground)]">
                    {p.bedrooms > 0 && <span>🛏 {p.bedrooms} bed</span>}
                    {p.bathrooms > 0 && <span>🚿 {p.bathrooms} bath</span>}
                    {p.lotArea && <span>{p.lotArea}sqm lot</span>}
                    {p.pricePerSqm && <span>{formatPeso(p.pricePerSqm)}/sqm</span>}
                  </div>
                  {p.type === "House and Lot" && <p className="mt-2 text-xs font-semibold text-[var(--primary)]">Aerial Viewer · {subdivisionForProject(p.project) ? `${availableLotCount(subdivisionForProject(p.project)!)} lots available` : "Blueprint available"}</p>}
                  {p.type === "Condominium" && <p className="mt-2 text-xs font-semibold text-[var(--primary)]">Interactive 3D Tower · {p.floors} selectable floors</p>}
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-display font-bold text-[var(--primary)] text-xl">{formatPeso(p.price)}</p>
                  <span className="text-xs font-semibold text-[var(--primary)]">View Details →</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

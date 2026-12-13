import { useMemo, useState } from "react";
import { Link } from "react-router";
import { Property, formatPeso } from "../data/mockData";
import StatusBadge from "./StatusBadge";
import { availableLotCount, livePropertyStatus, subdivisionForProject, useReservationStore } from "../data/subdivisions";

const CORRIDOR_CITIES = new Set(["Silay", "Talisay", "Bacolod"]);
const STATUS_COLOR = { Available: "#059669", Reserved: "#F59E0B", Sold: "#EF4444" };

export default function CorridorMap({ properties, focusId }: { properties: Property[]; focusId?: string }) {
  const reservationRevision = useReservationStore();
  const mapped = useMemo(() => {
    const seen = new Set<string>();
    return properties.flatMap((property) => {
      const subdivision = subdivisionForProject(property.project);
      if (!subdivision?.coords || !CORRIDOR_CITIES.has(subdivision.city) || seen.has(subdivision.id)) return [];
      seen.add(subdivision.id);
      const entryProperty = properties.find((item) => item.project === subdivision.project) ?? property;
      return [{ subdivision, property: entryProperty }];
    });
  }, [properties, reservationRevision]);
  // Buildings that are not part of a subdivision (commercial buildings, condominiums) get their own pin.
  const standalone = useMemo(() => {
    const seen = new Set<string>();
    return properties.filter((property) => {
      if (subdivisionForProject(property.project) || property.latitude === undefined || property.longitude === undefined || !CORRIDOR_CITIES.has(property.locationCity)) return false;
      const key = `${property.latitude},${property.longitude}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [properties, reservationRevision]);
  const focusedSubdivision = focusId ? subdivisionForProject(properties.find((property) => property.id === focusId)?.project ?? "") : undefined;
  const focusedStandalone = focusId ? standalone.find((property) => property.id === focusId) : undefined;
  const defaultId = focusedSubdivision?.id ?? (focusedStandalone ? `prop:${focusedStandalone.id}` : undefined) ?? mapped[0]?.subdivision.id ?? (standalone[0] ? `prop:${standalone[0].id}` : "");
  const [selectedId, setSelectedId] = useState(defaultId);
  const [nearby, setNearby] = useState(false);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [zoom, setZoom] = useState(12);
  const selected = mapped.find((entry) => entry.subdivision.id === selectedId);
  const selectedBuilding = standalone.find((property) => `prop:${property.id}` === selectedId);

  if (mapped.length === 0 && standalone.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--secondary)] p-8 text-center">
        <p className="font-semibold">Location map available for Silay–Bacolod only.</p>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">This property is outside the supported Negros Occidental corridor.</p>
      </div>
    );
  }

  const scale = Math.max(0.65, 1 - (zoom - 10) * 0.1);
  const bbox = [122.936 - 0.02 * scale, 10.66 - 0.02 * scale, 122.984 + 0.02 * scale, 10.816 + 0.02 * scale].join("%2C");

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] p-3">
        <div>
          <p className="text-sm font-semibold">Silay–Bacolod Property Corridor</p>
          <p className="text-xs text-[var(--muted-foreground)]">Approx. 23 km · 35–45 min drive via Lacson Street</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setNearby(!nearby)} className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${nearby ? "border-[var(--accent)] bg-green-50 text-[var(--accent)]" : "border-[var(--border)]"}`}>Nearby {nearby ? "On" : "Off"}</button>
          <button type="button" onClick={() => setZoom((value) => Math.min(15, value + 1))} className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-semibold" aria-label="Zoom in">Zoom +</button>
          <button type="button" onClick={() => setZoom((value) => Math.max(10, value - 1))} className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-semibold" aria-label="Zoom out">Zoom −</button>
          <button type="button" onClick={() => { setSelectedId(defaultId); setZoom(14); }} className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-semibold">Locate property</button>
          <button type="button" onClick={() => { setSelectedId(defaultId); setZoom(12); }} className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-semibold">Reset</button>
        </div>
      </div>

      <div className="relative h-[460px] overflow-hidden bg-[#e6e3da]">
        {loading && !failed && <div className="absolute inset-0 z-20 animate-pulse bg-[var(--secondary)]"><div className="mx-auto mt-36 h-24 w-56 rounded-xl bg-white/70" /></div>}
        {failed ? (
          <div className="absolute inset-0 flex items-center justify-center p-6 text-center"><div><p className="font-semibold">Map tiles could not be loaded.</p><p className="mt-1 text-sm text-[var(--muted-foreground)]">Property locations and corridor details are still available below.</p><button type="button" onClick={() => { setFailed(false); setLoading(true); }} className="mt-3 rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white">Try again</button></div></div>
        ) : (
          <iframe
            key={`${zoom}-${failed}`}
            title="OpenStreetMap of the Silay to Bacolod corridor"
            src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik`}
            className="h-full w-full border-0 pointer-events-none"
            onLoad={() => setLoading(false)}
            onError={() => { setLoading(false); setFailed(true); }}
          />
        )}

        {!failed && (
          <div className="pointer-events-none absolute inset-0">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
              <path d="M62 10 C60 30, 48 52, 38 90" fill="none" stroke="#C9903A" strokeWidth="1.4" strokeDasharray="2 1" />
            </svg>
            <span className="absolute left-[58%] top-[5%] rounded bg-[#1C1A17] px-2 py-1 text-[10px] font-bold text-white">SILAY CITY</span>
            <span className="absolute left-[32%] top-[88%] rounded bg-[#1C1A17] px-2 py-1 text-[10px] font-bold text-white">BACOLOD CITY</span>
            {mapped.map(({ subdivision }) => {
              const left = 30 + ((subdivision.coords!.lng - 122.95) / 0.02) * 32;
              const top = 88 - ((subdivision.coords!.lat - 10.6765) / 0.1235) * 78;
              return (
                <button
                  key={subdivision.id}
                  type="button"
                  onClick={() => setSelectedId(subdivision.id)}
                  className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-lg transition-transform hover:scale-125 focus:outline-none focus:ring-4 focus:ring-white"
                  style={{ left: `${Math.max(8, Math.min(92, left))}%`, top: `${Math.max(8, Math.min(92, top))}%`, width: 22, height: 22, background: availableLotCount(subdivision) > 0 ? STATUS_COLOR.Available : STATUS_COLOR.Reserved }}
                  aria-label={`Open ${subdivision.name}, ${availableLotCount(subdivision)} lots available`}
                />
              );
            })}
            {standalone.map((property) => {
              const left = 30 + ((property.longitude! - 122.95) / 0.02) * 32;
              const top = 88 - ((property.latitude! - 10.6765) / 0.1235) * 78;
              const status = livePropertyStatus(property);
              return (
                <button
                  key={property.id}
                  type="button"
                  onClick={() => setSelectedId(`prop:${property.id}`)}
                  className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 rounded-md border-2 border-white shadow-lg transition-transform hover:scale-125 focus:outline-none focus:ring-4 focus:ring-white"
                  style={{ left: `${Math.max(8, Math.min(92, left))}%`, top: `${Math.max(8, Math.min(92, top))}%`, width: 20, height: 20, background: STATUS_COLOR[status] }}
                  aria-label={`Show ${property.name}, ${formatPeso(property.price)}, ${status}`}
                />
              );
            })}
            {nearby && [
              ["School", "72%", "37%"], ["Hospital", "40%", "67%"], ["Mall", "48%", "76%"], ["Transport", "60%", "54%"], ["Church", "52%", "26%"],
            ].map(([label, left, top]) => <span key={label} className="absolute rounded bg-white px-2 py-1 text-[10px] font-semibold shadow" style={{ left, top }}>{label}</span>)}
          </div>
        )}

        {selectedBuilding && (
          <div className="absolute bottom-4 left-4 right-4 z-10 max-w-sm rounded-xl border border-[var(--border)] bg-white p-4 shadow-xl sm:right-auto sm:w-80">
            <div className="flex gap-3">
              <img src={selectedBuilding.image} alt={selectedBuilding.name} className="h-16 w-20 flex-none rounded-lg object-cover" />
              <div className="min-w-0"><p className="truncate font-semibold">{selectedBuilding.name}</p><p className="text-xs text-[var(--muted-foreground)]">{selectedBuilding.type} · {selectedBuilding.locationCity} City</p><div className="mt-1"><StatusBadge status={livePropertyStatus(selectedBuilding)} size="sm" /></div></div>
            </div>
            <p className="mt-2 font-display font-bold text-[var(--primary)]">{formatPeso(selectedBuilding.price)}</p>
            <Link to={`/properties/${selectedBuilding.id}`} className="mt-3 block rounded-lg bg-[var(--primary)] px-3 py-2 text-center text-xs font-semibold text-white">View Property</Link>
          </div>
        )}
        {selected && (
          <div className="absolute bottom-4 left-4 right-4 z-10 max-w-sm rounded-xl border border-[var(--border)] bg-white p-4 shadow-xl sm:right-auto sm:w-80">
            <div className="flex items-start justify-between gap-3"><div><p className="font-semibold">{selected.subdivision.name}</p><p className="text-xs text-[var(--muted-foreground)]">{selected.subdivision.city} City, Negros Occidental</p></div><StatusBadge status={availableLotCount(selected.subdivision) > 0 ? "Available" : "Reserved"} size="sm" /></div>
            <p className="mt-2 text-sm"><strong>{availableLotCount(selected.subdivision)}</strong> of {selected.subdivision.lots.length} lots available</p>
            <p className="text-xs text-[var(--muted-foreground)]">Starting at {formatPeso(Math.min(...selected.subdivision.lots.map((lot) => lot.price)))}</p>
            <Link to={`/properties/${selected.property.id}?tab=3d`} className="mt-3 block rounded-lg bg-[var(--primary)] px-3 py-2 text-center text-xs font-semibold text-white">Open Aerial Viewer</Link>
          </div>
        )}
      </div>
      <div className="flex flex-wrap gap-4 border-t border-[var(--border)] px-4 py-2 text-[11px] text-[var(--muted-foreground)]">
        {Object.entries(STATUS_COLOR).map(([status, color]) => <span key={status} className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />{status}</span>)}
        <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full border border-[var(--muted-foreground)]" />Subdivision</span>
        <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm border border-[var(--muted-foreground)]" />Building</span>
        <span className="ml-auto">Map data © OpenStreetMap contributors</span>
      </div>
    </div>
  );
}

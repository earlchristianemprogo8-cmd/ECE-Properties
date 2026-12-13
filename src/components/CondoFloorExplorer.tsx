import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate, useSearchParams } from "react-router";
import { useAuth } from "../context/AuthContext";
import { floorAmenities, floorName, unitFloorPlan, unitPhotos } from "../data/condoGallery";
import { CondoStatus, CondoUnit, condoBuildingById, liveUnitStatus } from "../data/condominiums";
import { Property, formatPeso } from "../data/mockData";
import { useReservationStore } from "../data/subdivisions";
import AskAgentButton from "./AskAgentButton";
import GalleryCarousel, { GalleryLightbox } from "./GalleryCarousel";
import SmartImage from "./SmartImage";
import StatusBadge from "./StatusBadge";

const RING: Record<CondoStatus, string> = { Available: "#059669", Reserved: "#D97706", Sold: "#DC2626" };

export default function CondoFloorExplorer({ property }: { property: Property }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const revision = useReservationStore();
  const building = condoBuildingById(property.condoBuildingId);
  const requestedUnitId = searchParams.get("ask") ?? searchParams.get("unit");

  const floors = useMemo(() => (building?.floors ?? []).map((floor) => ({ ...floor, units: floor.units.map((unit) => ({ ...unit, status: liveUnitStatus(unit) })) })), [building, revision]);
  const requestedUnit = floors.flatMap((floor) => floor.units).find((unit) => unit.id === requestedUnitId);
  const [floorNumber, setFloorNumber] = useState(requestedUnit?.floor ?? property.condoFloor ?? 1);
  const [unitId, setUnitId] = useState<string | null>(requestedUnit?.id ?? null);
  const [amenityIndex, setAmenityIndex] = useState<number | null>(null);
  const chipRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => { chipRefs.current[floorNumber - 1]?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" }); }, [floorNumber]);

  if (!building || floors.length === 0) {
    return <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--secondary)] p-8 text-center" role="alert"><p className="font-semibold">Floor information is not available yet.</p><p className="mt-1 text-sm text-[var(--muted-foreground)]">Please check back soon or ask our agent for the latest floor plans.</p></div>;
  }

  const floor = floors.find((item) => item.number === floorNumber) ?? floors[0];
  const amenities = floorAmenities(floor.number, building.amenitiesFloor);
  const unit = floor.units.find((item) => item.id === unitId) ?? floors.flatMap((item) => item.units).find((item) => item.id === unitId) ?? null;
  const available = floor.units.filter((item) => item.status === "Available").length;
  const top = floor.units.slice(0, 3);
  const bottom = floor.units.slice(3);

  const reserve = (target: CondoUnit) => {
    if (target.status !== "Available") return;
    const destination = target.propertyId ? `/reservations/new?property=${target.propertyId}` : `/reservations/new?unit=${target.id}`;
    navigate(user ? destination : `/login?redirect=${encodeURIComponent(destination)}`);
  };

  const unitTile = (item: CondoUnit) => (
    <button
      key={item.id}
      type="button"
      onClick={() => setUnitId(item.id)}
      aria-label={`Unit ${item.label}, ${item.unitType}, ${item.area} square meters, ${formatPeso(item.price)}, ${item.status}`}
      className="group relative overflow-hidden rounded-lg text-left text-white shadow-md transition hover:-translate-y-0.5 focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--primary)]/50"
      style={{ boxShadow: `inset 0 0 0 3px ${RING[item.status]}` }}
    >
      <SmartImage src={unitFloorPlan(item).src} alt="" className="aspect-[4/3] w-full" imgClassName="transition-transform duration-500 group-hover:scale-105" />
      <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
      <span className="absolute left-2 top-2 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase" style={{ background: RING[item.status] }}>{item.status}</span>
      <span className="absolute inset-x-2 bottom-2">
        <span className="block font-display text-base font-bold leading-tight">Unit {item.label}</span>
        <span className="block text-[11px] text-white/85">{item.unitType} · {item.area} sqm</span>
        <span className="block text-xs font-semibold text-[#f0c27a]">{formatPeso(item.price)}</span>
      </span>
    </button>
  );

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-[var(--border)] bg-white p-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">{building.name} · {building.tower} · Select a floor</p>
          <div className="flex gap-1">
            <button type="button" disabled={floorNumber <= 1} onClick={() => setFloorNumber(floorNumber - 1)} aria-label="Previous floor" className="h-8 w-8 rounded-lg border border-[var(--border)] disabled:opacity-40">‹</button>
            <button type="button" disabled={floorNumber >= building.totalFloors} onClick={() => setFloorNumber(floorNumber + 1)} aria-label="Next floor" className="h-8 w-8 rounded-lg border border-[var(--border)] disabled:opacity-40">›</button>
          </div>
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label="Floors">
          {floors.map((item, index) => {
            const open = item.units.filter((u) => u.status === "Available").length;
            return (
              <button key={item.number} ref={(el) => { chipRefs.current[index] = el; }} type="button" role="tab" aria-selected={item.number === floor.number} onClick={() => setFloorNumber(item.number)} className={`min-w-[64px] flex-none rounded-lg border px-3 py-2 text-center ${item.number === floor.number ? "border-[var(--primary)] bg-[var(--primary)] text-white" : "border-[var(--border)] hover:bg-[var(--muted)]"}`}>
                <span className="block text-sm font-bold">{floorName(item.number)}</span>
                <span className={`block text-[10px] ${item.number === floor.number ? "text-white/85" : "text-[var(--muted-foreground)]"}`}>{open} open</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section aria-label={`${floorName(floor.number)} unit layout`} className="overflow-hidden rounded-xl border border-[var(--border)] bg-white">
          <div className="flex flex-wrap items-end justify-between gap-2 border-b border-[var(--border)] p-4">
            <div><h3 className="font-display text-xl font-bold">{floor.number === 1 ? "Ground Floor" : `${floorName(floor.number)} · ${floor.label}`}</h3><p className="text-xs text-[var(--muted-foreground)]">{floor.units.length} units · {available} available · Tap a unit for photos, floor plan and price</p></div>
            <div className="flex flex-wrap gap-3 text-xs">{(Object.keys(RING) as CondoStatus[]).map((status) => <span key={status} className="flex items-center gap-1.5"><i className="h-3 w-3 rounded-sm" style={{ background: RING[status] }} />{status}</span>)}</div>
          </div>
          <div className="bg-[#d9d3c8] p-3 sm:p-4">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">{top.map(unitTile)}</div>
            <div className="relative my-2 h-14 overflow-hidden rounded-lg sm:my-3 sm:h-16">
              <SmartImage src={amenities[amenities.length - 1]?.src ?? "/assets/condominium/amenities/corridor.jpg"} alt="Floor corridor and elevator lobby" className="h-full w-full" />
              <span className="absolute inset-0 bg-black/45" />
              <span className="absolute inset-0 flex items-center justify-center gap-3 text-xs font-semibold uppercase tracking-[.2em] text-white">Corridor · Elevator Lobby · Fire Exits</span>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">{bottom.map(unitTile)}</div>
          </div>
        </section>

        <aside className="space-y-3" aria-label={`Shared amenities on ${floorName(floor.number)}`}>
          <div className="rounded-xl border border-[var(--border)] bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">Shared on this floor</p>
            <div className="mt-3 space-y-3">
              {amenities.map((amenity, index) => (
                <button key={amenity.key} type="button" onClick={() => setAmenityIndex(index)} className="group block w-full overflow-hidden rounded-lg border border-[var(--border)] text-left hover:shadow-md" aria-label={`View ${amenity.label} photo`}>
                  <SmartImage src={amenity.src} alt={amenity.alt} className="aspect-[16/9] w-full" imgClassName="transition-transform duration-500 group-hover:scale-105" />
                  <span className="block p-2.5"><span className="block text-sm font-semibold">{amenity.label}</span><span className="block text-xs text-[var(--muted-foreground)]">{amenity.description}</span></span>
                </button>
              ))}
            </div>
            {floor.number !== 1 && floor.number !== building.amenitiesFloor && <p className="mt-3 text-xs text-[var(--muted-foreground)]">Lobby and parking are on the Ground floor; the pool and gym are on {floorName(building.amenitiesFloor)}.</p>}
          </div>
        </aside>
      </div>

      {amenityIndex !== null && <GalleryLightbox images={amenities} index={amenityIndex} title={`${building.name} · ${floorName(floor.number)} amenities`} onIndex={setAmenityIndex} onClose={() => setAmenityIndex(null)} />}

      {unit && <UnitSheet unit={unit} property={property} buildingName={building.name} tower={building.tower} autoAsk={requestedUnitId === unit.id && searchParams.has("ask")} onClose={() => setUnitId(null)} onReserve={() => reserve(unit)} />}
    </div>
  );
}

function UnitSheet({ unit, property, buildingName, tower, autoAsk, onClose, onReserve }: { unit: CondoUnit; property: Property; buildingName: string; tower: string; autoAsk: boolean; onClose: () => void; onReserve: () => void }) {
  useEffect(() => {
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape" && !document.querySelector("[aria-label^='Ask the agent']") && !document.querySelector("[aria-label$='photo viewer']")) onClose(); };
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = overflow; };
  }, [onClose]);

  const plan = unitFloorPlan(unit);
  const label = `Unit ${unit.label} · ${floorName(unit.floor)}`;
  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 p-0 backdrop-blur-sm sm:items-center sm:p-6" onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl" role="dialog" aria-modal="true" aria-label={`${label} details`}>
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-[var(--border)] bg-white p-4">
          <div><p className="text-xs text-[var(--muted-foreground)]">{buildingName} · {tower}</p><h3 className="font-display text-2xl font-bold">{label}</h3><div className="mt-1"><StatusBadge status={unit.status} size="sm" /></div></div>
          <button type="button" onClick={onClose} aria-label="Close unit details" className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] hover:bg-[var(--muted)]">✕</button>
        </div>
        <div className="grid gap-5 p-4 lg:grid-cols-[minmax(0,1fr)_320px]">
          <GalleryCarousel images={unitPhotos(unit)} title={`${buildingName} ${label}`} heightClass="h-64 sm:h-[400px]" />
          <div className="space-y-4">
            <p className="font-display text-3xl font-bold text-[var(--primary)]">{formatPeso(unit.price)}</p>
            <dl className="grid grid-cols-2 gap-2 text-sm">
              {[["Unit type", unit.unitType], ["Floor area", `${unit.area} sqm`], ["Bedrooms", unit.bedrooms || "Studio"], ["Bathrooms", unit.bathrooms], ["Floor", floorName(unit.floor)], ["Price / sqm", formatPeso(Math.round(unit.price / unit.area))]].map(([key, value]) => (
                <div key={String(key)} className="rounded-lg bg-[var(--secondary)] p-2.5"><dt className="text-[11px] text-[var(--muted-foreground)]">{key}</dt><dd className="font-semibold">{value}</dd></div>
              ))}
            </dl>
            <div>
              <p className="mb-1.5 text-sm font-semibold">{plan.label}</p>
              <SmartImage src={plan.src} alt={plan.alt} className="aspect-[3/2] w-full rounded-lg border border-[var(--border)]" />
            </div>
            <div className="grid gap-2">
              <button type="button" onClick={onReserve} disabled={unit.status !== "Available"} className="rounded-lg bg-[var(--primary)] px-4 py-3 text-sm font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:bg-[var(--muted)] disabled:text-[var(--muted-foreground)]">{unit.status === "Available" ? "Reserve This Unit" : unit.status}</button>
              <AskAgentButton
                variant="outline"
                label="Ask the Agent about this unit"
                autoOpen={autoAsk}
                subject={{ type: "unit", id: unit.id, label: `${buildingName.replace("ECE ", "")} — ${label}`, projectName: buildingName, agentName: property.agent.name, propertyId: unit.propertyId, price: unit.price, url: `/properties/${property.id}?tab=floors&unit=${unit.id}` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

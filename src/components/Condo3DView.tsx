import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { Property, PROPERTIES, formatPeso } from "../data/mockData";
import { CondoStatus, CondoUnit, condoBuildingById } from "../data/condominiums";
import { floorAmenities, floorName, unitFloorPlan, unitPhotos } from "../data/condoGallery";
import { livePropertyStatus, useReservationStore } from "../data/subdivisions";
import SmartImage from "./SmartImage";
import StatusBadge from "./StatusBadge";

const STATUS_COLORS: Record<CondoStatus, { background: string; border: string }> = {
  Available: { background: "#D1FAE5", border: "#059669" },
  Reserved: { background: "#FEF3C7", border: "#D97706" },
  Sold: { background: "#FEE2E2", border: "#DC2626" },
};

const COMPLEX_IMAGE = "/assets/condominium/complex/complex-aerial.jpg";
const TOWER_IMAGE = "/assets/condominium/complex/tower-elevation.jpg";

/** Tower outlines on the complex aerial render, as percentages of the image. */
const TOWER_HOTSPOTS: Record<"A" | "B" | "C", { left: number; top: number; width: number; height: number }> = {
  A: { left: 8.5, top: 14, width: 24.5, height: 42 },
  B: { left: 38.4, top: 6.3, width: 22.5, height: 44.5 },
  C: { left: 66, top: 15.6, width: 24.5, height: 47 },
};

/** Floor band on the tower elevation render (image is 1024×1536). */
function floorBand(floor: number) {
  if (floor === 1) return { top: 80, height: 11 };
  const bottom = (1228 - (floor - 2) * 91.5) / 1536 * 100;
  const height = 91.5 / 1536 * 100;
  return { top: bottom - height, height };
}

interface Props {
  property: Property;
  compact?: boolean;
  onSelect?: (property: Property) => void;
}

export default function Condo3DView({ property, compact = false, onSelect }: Props) {
  const reservationRevision = useReservationStore();
  const building = condoBuildingById(property.condoBuildingId);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<"complex" | "building" | "floor">("complex");
  const [selectedTower, setSelectedTower] = useState<"A" | "B" | "C">("A");
  const [selectedFloor, setSelectedFloor] = useState(property.condoFloor ?? 1);
  const [selectedUnitId, setSelectedUnitId] = useState("");
  const [hoverFloor, setHoverFloor] = useState<number | null>(null);

  useEffect(() => {
    setLoading(true);
    const timer = window.setTimeout(() => setLoading(false), 450);
    return () => window.clearTimeout(timer);
  }, [property.id]);

  const effectiveFloors = useMemo(() => {
    if (!building) return [];
    return building.floors.map((floor) => ({
      ...floor,
      units: floor.units.map((unit) => {
        if (!unit.propertyId) return unit;
        const linked = PROPERTIES.find((item) => item.id === unit.propertyId);
        return linked ? { ...unit, status: livePropertyStatus(linked) } : unit;
      }),
    }));
  }, [building, reservationRevision]);

  const floor = effectiveFloors.find((item) => item.number === selectedFloor);
  const selectedUnit = floor?.units.find((unit) => unit.id === selectedUnitId)
    ?? floor?.units.find((unit) => unit.label === property.condoUnit)
    ?? floor?.units[0];

  useEffect(() => {
    if (floor && !floor.units.some((unit) => unit.id === selectedUnitId)) setSelectedUnitId(floor.units[0]?.id ?? "");
  }, [floor, selectedUnitId]);

  if (!building) {
    return (
      <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--secondary)] p-8 text-center" role="alert">
        <p className="font-semibold">3D building model unavailable</p>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">Floor data for this condominium has not been published yet.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className={`${compact ? "h-[420px]" : "h-[600px]"} animate-pulse rounded-xl bg-[var(--secondary)] p-5`} role="status" aria-label="Loading condominium 3D model">
        <div className="h-9 w-56 rounded-lg bg-white/70" />
        <div className="mx-auto mt-10 h-[70%] max-w-md rounded-2xl bg-white/70" />
      </div>
    );
  }

  const selectFloor = (floorNumber: number) => {
    setSelectedFloor(floorNumber);
    setMode("floor");
  };

  const selectUnit = (unit: CondoUnit) => {
    setSelectedUnitId(unit.id);
    if (selectedTower === "A" && unit.propertyId) {
      const linked = PROPERTIES.find((item) => item.id === unit.propertyId);
      if (linked && unit.status === "Available") onSelect?.(linked);
    }
  };

  const unitTile = (unit: CondoUnit) => {
    const active = selectedUnit?.id === unit.id;
    return (
      <button
        key={unit.id}
        type="button"
        onClick={() => selectUnit(unit)}
        aria-label={`Unit ${unit.label}, ${unit.unitType}, ${unit.area} square meters, ${formatPeso(unit.price)}, ${unit.status}`}
        aria-pressed={active}
        className={`group relative overflow-hidden rounded-lg text-left text-white shadow-md transition hover:-translate-y-0.5 focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--primary)]/50 ${active ? "ring-4 ring-[var(--primary)]" : ""}`}
        style={{ boxShadow: `inset 0 0 0 3px ${STATUS_COLORS[unit.status].border}` }}
      >
        <SmartImage src={unitFloorPlan(unit).src} alt="" className="aspect-[4/3] w-full" imgClassName="transition-transform duration-500 group-hover:scale-105" />
        <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
        <span className="absolute left-2 top-2 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase" style={{ background: STATUS_COLORS[unit.status].border }}>{unit.status}</span>
        <span className="absolute inset-x-2 bottom-2">
          <span className="block font-display text-base font-bold leading-tight">Unit {unit.label}</span>
          <span className="block text-[11px] text-white/85">{unit.unitType} · {unit.area} sqm</span>
        </span>
      </button>
    );
  };

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] p-3">
        <div>
          <p className="font-display text-lg font-bold">{building.name} · Tower {selectedTower}</p>
          <p className="text-xs text-[var(--muted-foreground)]">{building.totalFloors} floors · Select a tower, then any floor to see its units</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="flex rounded-lg bg-[var(--secondary)] p-1" role="group" aria-label="Condominium view">
            <button type="button" onClick={() => setMode("complex")} aria-pressed={mode === "complex"} className={`rounded-md px-3 py-1.5 text-xs font-semibold ${mode === "complex" ? "bg-white text-[var(--primary)] shadow-sm" : "text-[var(--muted-foreground)]"}`}>Residential Complex</button>
            <button type="button" onClick={() => setMode("building")} aria-pressed={mode === "building"} className={`rounded-md px-3 py-1.5 text-xs font-semibold ${mode === "building" ? "bg-white text-[var(--primary)] shadow-sm" : "text-[var(--muted-foreground)]"}`}>Building Stack</button>
            <button type="button" onClick={() => setMode("floor")} aria-pressed={mode === "floor"} className={`rounded-md px-3 py-1.5 text-xs font-semibold ${mode === "floor" ? "bg-white text-[var(--primary)] shadow-sm" : "text-[var(--muted-foreground)]"}`}>Floor {selectedFloor}</button>
          </div>
        </div>
      </div>

      {mode === "complex" ? (
        <div className="bg-[#1C1A17]">
          <div className="relative mx-auto aspect-[3/2] w-full max-w-[1100px] overflow-hidden">
            <SmartImage src={COMPLEX_IMAGE} alt={`Aerial view of ${building.name}: three residential towers on a parking podium with a pool deck, lobby and landscaped grounds`} className="absolute inset-0 h-full w-full" label="Complex render coming soon" />
            <div className="pointer-events-none absolute left-3 top-3 rounded-lg bg-black/60 px-3 py-2 text-white backdrop-blur">
              <p className="font-display text-base font-bold">{building.name}</p>
              <p className="text-[11px] text-white/75">Residential complex · Click a tower to explore its floors</p>
            </div>
            {(["A", "B", "C"] as const).map((tower) => {
              const box = TOWER_HOTSPOTS[tower];
              const active = selectedTower === tower;
              return (
                <button
                  key={tower}
                  type="button"
                  onClick={() => { setSelectedTower(tower); setMode("building"); }}
                  aria-label={`Open Tower ${tower} floors`}
                  className={`group absolute rounded-md border-2 transition focus:outline-none focus-visible:ring-4 focus-visible:ring-white ${active ? "border-[var(--primary)] bg-[var(--primary)]/10" : "border-transparent hover:border-white/90 hover:bg-white/10"}`}
                  style={{ left: `${box.left}%`, top: `${box.top}%`, width: `${box.width}%`, height: `${box.height}%` }}
                >
                  <span className={`absolute left-1/2 top-2 -translate-x-1/2 whitespace-nowrap rounded px-2 py-1 text-[11px] font-bold text-white shadow ${active ? "bg-[var(--primary)]" : "bg-black/70 group-hover:bg-black/85"}`}>TOWER {tower}</span>
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap justify-center gap-2 bg-white p-3">
            {(["A", "B", "C"] as const).map((tower) => <button key={tower} type="button" onClick={() => { setSelectedTower(tower); setMode("building"); }} className={`rounded-lg px-3 py-2 text-xs font-semibold ${selectedTower === tower ? "bg-[var(--primary)] text-white" : "border border-[var(--border)] bg-white hover:bg-[var(--muted)]"}`}>Open Tower {tower}</button>)}
          </div>
        </div>
      ) : mode === "building" ? (
        <div className={`grid ${compact ? "" : "lg:grid-cols-[1fr_250px]"} bg-gradient-to-b from-[#cfe3f3] to-[#eef1ea]`}>
          <div className={`${compact ? "h-[380px]" : "h-[560px]"} relative flex justify-center overflow-hidden`}>
            <div className="relative h-full aspect-[2/3]">
              <SmartImage src={TOWER_IMAGE} alt={`Front elevation of ${building.name} Tower ${selectedTower}, twelve floors`} className="absolute inset-0 h-full w-full" label="Tower render coming soon" />
              {effectiveFloors.map((item) => {
                const band = floorBand(item.number);
                const selected = item.number === selectedFloor;
                const hovered = item.number === hoverFloor;
                const available = item.units.filter((unit) => unit.status === "Available").length;
                return (
                  <button
                    key={item.number}
                    type="button"
                    onClick={() => selectFloor(item.number)}
                    onMouseEnter={() => setHoverFloor(item.number)}
                    onMouseLeave={() => setHoverFloor(null)}
                    onFocus={() => setHoverFloor(item.number)}
                    onBlur={() => setHoverFloor(null)}
                    aria-label={`${floorName(item.number)}, ${available} of ${item.units.length} units available`}
                    aria-pressed={selected}
                    className={`absolute left-[22%] w-[56%] border-2 transition focus:outline-none ${selected ? "border-[var(--primary)] bg-[var(--primary)]/25" : hovered ? "border-white bg-white/25" : "border-transparent"}`}
                    style={{ top: `${band.top}%`, height: `${band.height}%` }}
                  >
                    {(selected || hovered) && (
                      <span className={`absolute left-full top-1/2 ml-2 -translate-y-1/2 whitespace-nowrap rounded px-2 py-1 text-[11px] font-semibold text-white shadow ${selected ? "bg-[var(--primary)]" : "bg-black/75"}`}>{floorName(item.number)} · {available} open</span>
                    )}
                  </button>
                );
              })}
            </div>
            <div className="pointer-events-none absolute left-3 top-3 rounded-lg bg-white/90 px-3 py-2 text-xs shadow-sm">Tower {selectedTower} · Click a floor · Selected: <strong>{floorName(selectedFloor)}</strong></div>
          </div>

          {!compact && (
            <aside className="border-l border-[var(--border)] bg-white/80 p-4 backdrop-blur">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">Floors</p>
              <div className="mt-3 grid max-h-[490px] grid-cols-2 gap-2 overflow-y-auto pr-1">
                {effectiveFloors.slice().reverse().map((item) => {
                  const available = item.units.filter((unit) => unit.status === "Available").length;
                  return <button key={item.number} type="button" onClick={() => selectFloor(item.number)} onMouseEnter={() => setHoverFloor(item.number)} onMouseLeave={() => setHoverFloor(null)} className={`rounded-lg border p-2 text-left ${item.number === selectedFloor ? "border-[var(--primary)] bg-amber-50" : "border-[var(--border)] hover:bg-[var(--muted)]"}`}><span className="block text-sm font-bold">{item.number === 1 ? "Ground" : `Floor ${item.number}`}</span><span className="text-[10px] text-[var(--muted-foreground)]">{available} available · {item.units.length} units</span></button>;
                })}
              </div>
            </aside>
          )}
        </div>
      ) : floor && selectedUnit ? (
        <div className={`grid ${compact ? "" : "lg:grid-cols-[1fr_300px]"}`}>
          <div className={`${compact ? "min-h-[350px]" : "min-h-[520px]"} bg-[#e8edf0] p-3 sm:p-6`}>
            <div className="mb-4 flex items-center justify-between gap-2">
              <button type="button" disabled={selectedFloor <= 1} onClick={() => setSelectedFloor((value) => Math.max(1, value - 1))} className="rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-xs font-semibold disabled:opacity-40">Previous Floor</button>
              <div className="text-center"><p className="font-display text-xl font-bold">{floor.number === 1 ? "Ground Floor" : `Floor ${floor.number}`}</p><p className="text-xs text-[var(--muted-foreground)]">{floor.label}</p></div>
              <button type="button" disabled={selectedFloor >= building.totalFloors} onClick={() => setSelectedFloor((value) => Math.min(building.totalFloors, value + 1))} className="rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-xs font-semibold disabled:opacity-40">Next Floor</button>
            </div>
            <div className="mx-auto max-w-3xl rounded-xl bg-[#d4cec3] p-2 shadow-inner sm:p-3">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{floor.units.slice(0, 3).map((unit) => unitTile(unit))}</div>
              <div className="relative my-2 h-12 overflow-hidden rounded-lg sm:h-14">
                <SmartImage src="/assets/condominium/amenities/corridor.jpg" alt="Floor corridor and elevator lobby" className="h-full w-full" />
                <span className="absolute inset-0 bg-black/45" />
                <span className="absolute inset-0 flex items-center justify-center text-[11px] font-semibold uppercase tracking-[.2em] text-white">Corridor · Elevators · Fire Exits</span>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{floor.units.slice(3).map((unit) => unitTile(unit))}</div>
            </div>
            {floorAmenities(floor.number, building.amenitiesFloor).filter((amenity) => amenity.key !== "corridor").length > 0 && (
              <div className="mx-auto mt-3 grid max-w-3xl gap-2 sm:grid-cols-2">
                {floorAmenities(floor.number, building.amenitiesFloor).filter((amenity) => amenity.key !== "corridor").map((amenity) => (
                  <div key={amenity.key} className="relative h-24 overflow-hidden rounded-lg">
                    <SmartImage src={amenity.src} alt={amenity.alt} className="h-full w-full" />
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-3 pb-2 pt-6 text-xs font-semibold text-white">{amenity.label} · on this floor</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {!compact && (
            <aside className="border-l border-[var(--border)] bg-white p-5">
              <p className="text-xs uppercase tracking-wide text-[var(--muted-foreground)]">Tower {selectedTower} · {floorName(floor.number)}</p>
              <h3 className="mt-1 font-display text-xl font-bold">Unit {selectedUnit.label}</h3>
              <div className="mt-2"><StatusBadge status={selectedUnit.status} size="sm" /></div>
              <p className="mt-3 font-display text-2xl font-bold text-[var(--primary)]">{formatPeso(selectedUnit.price)}</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <SmartImage src={unitPhotos(selectedUnit)[0].src} alt={unitPhotos(selectedUnit)[0].alt} className="aspect-[4/3] rounded-lg" />
                <SmartImage src={unitFloorPlan(selectedUnit).src} alt={unitFloorPlan(selectedUnit).alt} className="aspect-[4/3] rounded-lg" />
              </div>
              <dl className="mt-4 space-y-2 text-sm">
                {[["Unit type", selectedUnit.unitType], ["Floor area", `${selectedUnit.area} sqm`], ["Bedrooms", selectedUnit.bedrooms || "Studio"], ["Bathrooms", selectedUnit.bathrooms], ["Parking", selectedUnit.unitType === "Studio" ? "Optional" : "1 slot"]].map(([label, value]) => <div key={label} className="flex justify-between gap-3 border-b border-[var(--border)] pb-2"><dt className="text-[var(--muted-foreground)]">{label}</dt><dd className="font-semibold">{value}</dd></div>)}
              </dl>
              {selectedTower === "A" && selectedUnit.propertyId ? <Link to={`/properties/${selectedUnit.propertyId}`} className="mt-5 block rounded-lg bg-[var(--primary)] px-4 py-2.5 text-center text-sm font-semibold text-white">View Unit Details</Link> : <p className="mt-5 rounded-lg bg-[var(--secondary)] p-3 text-xs text-[var(--muted-foreground)]">See photos, floor plan and reservation for every unit in the Floor Explorer tab.</p>}
            </aside>
          )}
        </div>
      ) : (
        <div className="p-10 text-center"><p className="font-semibold">No floor data available.</p></div>
      )}

      <div className="flex flex-wrap items-center gap-4 border-t border-[var(--border)] bg-white px-4 py-3 text-xs">
        {(Object.keys(STATUS_COLORS) as CondoStatus[]).map((status) => <span key={status} className="flex items-center gap-1.5"><i className="h-3 w-3 rounded-sm border" style={{ background: STATUS_COLORS[status].background, borderColor: STATUS_COLORS[status].border }} />{status}</span>)}
        <span className="ml-auto text-[var(--muted-foreground)]">Every floor and unit is selectable</span>
      </div>
    </div>
  );
}

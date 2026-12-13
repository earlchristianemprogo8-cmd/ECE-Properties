import { PointerEvent as ReactPointerEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import AskAgentButton from "./AskAgentButton";
import { GalleryLightbox } from "./GalleryCarousel";
import { galleryForModel } from "../data/modelGallery";
import { useAuth } from "../context/AuthContext";
import { Property, formatPeso } from "../data/mockData";
import {
  HOUSE_MODELS, Lot, LotStatus, liveLotStatus, lotForProperty, lotLabel, lotToProperty, modelById, subdivisionForProject, useReservationStore,
} from "../data/subdivisions";
import ModelRealisticView from "./ModelRealisticView";
import HouseTour from "./HouseTour";
import PropertyBlueprint from "./PropertyBlueprint";
import StatusBadge from "./StatusBadge";

type ViewMode = "aerial" | "site" | "blueprint";
type StatusFilter = "All" | LotStatus;
type ModelFilter = "All" | "A" | "B" | "C";
type PriceFilter = "All" | "Under ₱4M" | "₱4M–₱6M" | "Above ₱6M";

const STATUS: Record<LotStatus, { bg: string; ring: string; text: string }> = {
  Available: { bg: "#15803d", ring: "rgba(34,197,94,.45)", text: "green" },
  Reserved: { bg: "#d97706", ring: "rgba(245,158,11,.45)", text: "amber" },
  Sold: { bg: "#b91c1c", ring: "rgba(239,68,68,.45)", text: "red" },
};

function pinPosition(lot: Lot) {
  if (lot.block >= 7) {
    // Phase 2 blocks sit along the lower edge of the community.
    const right = lot.block === 8;
    return { x: (right ? 56 : 12) + (lot.lot - 1) * 5.4, y: (right ? 76 : 74) + (lot.lot % 2) * 1.4 };
  }
  const row = (lot.block - 1) % 3;
  const right = lot.block > 3;
  const xBase = right ? 57 : 13;
  const x = xBase + (lot.lot - 1) * 6.3 + (row % 2) * 1.3;
  const y = 19 + row * 20 + (right ? 2.5 : 0) + ((lot.lot + lot.block) % 2) * 1.5;
  return { x, y };
}

function priceMatches(lot: Lot, filter: PriceFilter) {
  if (filter === "Under ₱4M") return lot.price < 4_000_000;
  if (filter === "₱4M–₱6M") return lot.price >= 4_000_000 && lot.price <= 6_000_000;
  if (filter === "Above ₱6M") return lot.price > 6_000_000;
  return true;
}

function searchMatches(lot: Lot, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const nums = q.match(/\d+/g)?.map(Number) ?? [];
  if (nums.length >= 2) return lot.block === nums[0] && lot.lot === nums[1];
  if (nums.length === 1) {
    if (q.includes("block") || q.startsWith("b")) return lot.block === nums[0];
    if (q.includes("lot") || q.startsWith("l")) return lot.lot === nums[0];
    return lot.block === nums[0] || lot.lot === nums[0];
  }
  return modelById(lot.modelId).name.toLowerCase().includes(q);
}

interface Props {
  property: Property;
  compact?: boolean;
  onSelect?: (property: Property) => void;
  onExit?: () => void;
}

export default function AerialCommunityViewer({ property, compact = false, onSelect, onExit }: Props) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const revision = useReservationStore();
  const subdivision = subdivisionForProject(property.project);
  const linkedLot = lotForProperty(property.id);
  const [searchParams] = useSearchParams();
  const focusLotId = [searchParams.get("ask"), searchParams.get("lot")].find((id) => id && subdivision?.lots.some((lot) => lot.id === id)) ?? null;
  const [selectedId, setSelectedId] = useState<string | null>(focusLotId ?? property.lotId ?? linkedLot?.id ?? null);
  const [cardOpen, setCardOpen] = useState(Boolean(focusLotId) && !compact);
  const [photosOpen, setPhotosOpen] = useState<number | null>(null);
  const [tourId, setTourId] = useState<string | null>(null);
  const [blueprintOpen, setBlueprintOpen] = useState(false);
  const [mode, setMode] = useState<ViewMode>("aerial");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [modelFilter, setModelFilter] = useState<ModelFilter>("All");
  const [priceFilter, setPriceFilter] = useState<PriceFilter>("All");
  const [query, setQuery] = useState("");
  const [pinsVisible, setPinsVisible] = useState(true);
  const [listVisible, setListVisible] = useState(!compact);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [imageLoading, setImageLoading] = useState(true);
  const [imageFailed, setImageFailed] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [notice, setNotice] = useState("");
  const [fullscreen, setFullscreen] = useState(false);
  const [modelsOpen, setModelsOpen] = useState(false);
  const [modelsTab, setModelsTab] = useState<"A" | "B" | "C">("A");
  const rootRef = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinchDistance = useRef<number | null>(null);
  const dragMoved = useRef(false);
  const lastPoint = useRef<{ x: number; y: number } | null>(null);

  const lots = useMemo(() => (subdivision?.lots ?? []).map((lot) => ({ ...lot, status: liveLotStatus(lot) })), [subdivision, revision]);
  const selected = lots.find((lot) => lot.id === selectedId) ?? null;
  const tourLot = lots.find((lot) => lot.id === tourId) ?? null;
  const selectedModel = selected ? modelById(selected.modelId) : null;
  const selectedProperty = selected ? lotToProperty(selected) : null;

  const visibleLots = useMemo(() => lots.filter((lot) =>
    (statusFilter === "All" || lot.status === statusFilter) &&
    (modelFilter === "All" || lot.modelId === modelFilter) &&
    priceMatches(lot, priceFilter) && searchMatches(lot, query)
  ), [lots, statusFilter, modelFilter, priceFilter, query]);
  const visibleIds = useMemo(() => new Set(visibleLots.map((lot) => lot.id)), [visibleLots]);
  const counts = useMemo(() => ({
    Available: lots.filter((lot) => lot.status === "Available").length,
    Reserved: lots.filter((lot) => lot.status === "Reserved").length,
    Sold: lots.filter((lot) => lot.status === "Sold").length,
  }), [lots]);

  useEffect(() => {
    if (compact) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [compact]);

  useEffect(() => {
    const onFullscreen = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFullscreen);
    return () => document.removeEventListener("fullscreenchange", onFullscreen);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (tourId) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable) && event.key !== "Escape") return;
      if (document.querySelector("[aria-label^='Ask the agent']") || document.querySelector("[aria-label$='photo viewer']")) return;
      if (event.key === "Escape") {
        if (blueprintOpen) setBlueprintOpen(false);
        else if (cardOpen) setCardOpen(false);
        else onExit?.();
      }
      if (event.key === "+" || event.key === "=") setZoom((value) => Math.min(3, value * 1.18));
      if (event.key === "-") setZoom((value) => Math.max(1, value / 1.18));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [blueprintOpen, cardOpen, onExit, tourId]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const onWheel = (event: WheelEvent) => {
      if (mode === "blueprint") return;
      event.preventDefault();
      setZoom((value) => Math.max(1, Math.min(3, value * (1 - event.deltaY * 0.001))));
    };
    root.addEventListener("wheel", onWheel, { passive: false });
    return () => root.removeEventListener("wheel", onWheel);
  }, [mode]);

  const resetView = () => { setZoom(1); setPan({ x: 0, y: 0 }); };

  const pick = useCallback((lot: Lot, open = true) => {
    if (dragMoved.current) return;
    setSelectedId(lot.id);
    setNotice("");
    if (compact) {
      if (lot.status === "Available") onSelect?.(lotToProperty(lot));
      else setNotice(`${lotLabel(lot)} is ${lot.status.toLowerCase()} and cannot be reserved.`);
    } else if (open) setCardOpen(true);
  }, [compact, onSelect]);

  const step = (direction: -1 | 1) => {
    const pool = visibleLots.length ? visibleLots : lots;
    if (!pool.length) return;
    const index = pool.findIndex((lot) => lot.id === selectedId);
    const next = index < 0 ? pool[0] : pool[(index + direction + pool.length) % pool.length];
    setSelectedId(next.id);
    setCardOpen(true);
  };

  const reserve = (lot: Lot) => {
    if (lot.status !== "Available") return;
    const destination = `/reservations/new?${lot.propertyId ? `property=${lot.propertyId}&` : ""}lot=${lot.id}`;
    navigate(user ? destination : `/login?redirect=${encodeURIComponent(destination)}`);
  };

  const pointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (mode === "blueprint") return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    lastPoint.current = { x: event.clientX, y: event.clientY };
    dragMoved.current = false;
    setDragging(true);
  };

  const pointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinchDistance.current) setZoom((value) => Math.max(1, Math.min(3, value * distance / pinchDistance.current!)));
      pinchDistance.current = distance;
      dragMoved.current = true;
      return;
    }
    if (!lastPoint.current) return;
    const dx = event.clientX - lastPoint.current.x;
    const dy = event.clientY - lastPoint.current.y;
    if (Math.abs(dx) + Math.abs(dy) > 2) dragMoved.current = true;
    setPan((value) => ({ x: value.x + dx, y: value.y + dy }));
    lastPoint.current = { x: event.clientX, y: event.clientY };
  };

  const pointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    pointers.current.delete(event.pointerId);
    if (pointers.current.size < 2) pinchDistance.current = null;
    if (pointers.current.size === 0) { setDragging(false); lastPoint.current = null; }
  };

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await rootRef.current?.requestFullscreen?.();
    } catch { setNotice("Fullscreen is not available in this browser."); }
  };

  if (!subdivision) {
    return (
      <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--secondary)] p-8 text-center" role="alert">
        <p className="font-semibold">Aerial view unavailable</p>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">Subdivision data for this property could not be loaded.</p>
      </div>
    );
  }

  const shell = compact ? "relative h-[560px] overflow-hidden rounded-xl border border-[var(--border)]" : "fixed inset-x-0 bottom-0 top-16 z-20";
  const glass = "border border-white/20 bg-[#171512]/75 text-white shadow-2xl backdrop-blur-xl";
  const iconButton = `flex h-9 w-9 items-center justify-center rounded-lg ${glass} transition hover:bg-black/80 focus:outline-none focus:ring-2 focus:ring-white`;

  return (
    <div ref={rootRef} className={`${shell} overflow-hidden bg-[#172113] text-white animate-[fadeUp_.55s_ease-out]`} aria-label={`${subdivision.name} aerial community viewer`}>
      <div
        className={`absolute inset-0 touch-none overflow-hidden ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
        onPointerDown={pointerDown}
        onPointerMove={pointerMove}
        onPointerUp={pointerUp}
        onPointerCancel={pointerUp}
        role="application"
        aria-label="Aerial image. Drag to pan, scroll or pinch to zoom."
      >
        {imageLoading && !imageFailed && <div className="absolute inset-0 z-10 animate-pulse bg-[#263522]" role="status" aria-label="Loading aerial community image"><div className="absolute inset-x-[15%] top-[25%] h-[45%] rounded-3xl bg-white/5" /></div>}
        {imageFailed ? (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#263522] p-6 text-center">
            <div><p className="font-display text-xl font-bold">Aerial image unavailable</p><p className="mt-1 text-sm text-white/70">The lot data is safe. Retry the placeholder image when your connection is available.</p><button type="button" onClick={() => { setImageFailed(false); setImageLoading(true); }} className="mt-4 rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-semibold">Retry image</button></div>
          </div>
        ) : mode === "blueprint" && selected && selectedModel ? (
          <div className="absolute inset-0 overflow-auto bg-[#ece9e0] p-4 pt-24 sm:p-12 sm:pt-28">
            <div className="mx-auto max-w-5xl text-[#1C1A17]"><PropertyBlueprint id={selected.id} code={`${subdivision.code}-B${selected.block}L${selected.lot}`} title={`${lotLabel(selected)} · ${selectedModel.name}`} model={selectedModel} floorArea={selected.floorArea} lotArea={selected.area} bedrooms={selected.bedrooms} bathrooms={selected.bathrooms} /></div>
          </div>
        ) : (
          <div className="absolute inset-0 origin-center transition-transform duration-200 ease-out" style={{ transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})` }}>
            <img
              src="/property-views/birds-eye.png"
              alt={`Aerial placeholder render of ${subdivision.name} showing houses, roads, trees and community amenities`}
              className={`pointer-events-none h-full w-full object-cover ${mode === "site" ? "saturate-[.6] contrast-[1.08] brightness-[.8]" : ""}`}
              onLoad={() => setImageLoading(false)}
              onError={() => { setImageLoading(false); setImageFailed(true); }}
              draggable={false}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/25" />
            {pinsVisible && lots.some((lot) => lot.phase === 2) && (
              <div className="pointer-events-none absolute left-[8%] right-[8%] top-[69%] h-[12%] rounded-2xl border-2 border-dashed border-[#f0b75d]/80 bg-[#f0b75d]/10">
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-[#171512]/85 px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#f0b75d]">PHASE 2 · BLOCKS 7–8 · ACACIA EXTENSION ROAD</span>
              </div>
            )}
            {mode === "site" && <div className="pointer-events-none absolute inset-[8%] rounded-[3rem] border-2 border-dashed border-white/70 bg-white/5"><span className="absolute left-1/2 top-3 -translate-x-1/2 rounded bg-black/65 px-3 py-1 text-xs font-semibold">SITE MAP OVERLAY · {subdivision.name}</span></div>}
            {pinsVisible && lots.map((lot) => {
              const pos = pinPosition(lot);
              const color = STATUS[lot.status];
              const visible = visibleIds.has(lot.id);
              const active = selectedId === lot.id;
              const hovered = hoverId === lot.id;
              return (
                <div key={lot.id} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${pos.x}%`, top: `${pos.y}%`, opacity: visible ? 1 : 0.13, pointerEvents: visible ? "auto" : "none" }}>
                  <button
                    type="button"
                    onPointerDown={(event) => event.stopPropagation()}
                    onClick={(event) => { event.stopPropagation(); dragMoved.current = false; pick(lot); }}
                    onMouseEnter={() => setHoverId(lot.id)}
                    onMouseLeave={() => setHoverId(null)}
                    onFocus={() => setHoverId(lot.id)}
                    onBlur={() => setHoverId(null)}
                    aria-label={`${lotLabel(lot)}, ${formatPeso(lot.price)}, ${lot.status}`}
                    aria-pressed={active}
                    className={`relative flex items-center justify-center rounded-full border-2 border-white font-bold text-white shadow-xl transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-white/70 ${active ? "animate-pulse" : ""}`}
                    style={{ width: active || hovered ? 38 : 30, height: active || hovered ? 38 : 30, background: color.bg, boxShadow: active ? `0 0 0 8px ${color.ring}, 0 5px 16px rgba(0,0,0,.4)` : "0 4px 10px rgba(0,0,0,.45)", fontSize: active || hovered ? 10 : 9 }}
                  >
                    {lot.block}-{lot.lot}
                  </button>
                  {(hovered || active) && (
                    <div className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 w-40 -translate-x-1/2 rounded-lg bg-[#171512]/95 p-2 text-center text-xs text-white shadow-xl backdrop-blur">
                      <p className="font-semibold">{lotLabel(lot)}</p><p>{formatPeso(lot.price)} · {lot.status}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Branding overlay */}
      <div className="pointer-events-none absolute left-3 top-3 z-20 sm:left-5 sm:top-5">
        <div className={`pointer-events-auto flex items-center gap-3 rounded-xl px-3 py-2.5 sm:px-4 ${glass}`}>
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--primary)]"><svg width="19" height="19" viewBox="0 0 24 24" fill="white" aria-hidden="true"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /></svg></div>
          <div><p className="text-[10px] uppercase tracking-[.18em] text-white/65">ECE Properties</p><h2 className="font-display text-base font-bold sm:text-xl">{subdivision.name}</h2><p className="hidden text-[11px] text-white/65 sm:block">Interactive Aerial Community Viewer · {subdivision.city}</p></div>
        </div>
        {!compact && onExit && <button type="button" onClick={onExit} className={`pointer-events-auto mt-2 rounded-lg px-3 py-2 text-xs font-semibold ${glass}`}>← Back to Property</button>}
      </div>

      {/* Corner controls */}
      <div className="absolute right-3 top-3 z-30 flex flex-col gap-2 sm:right-5 sm:top-5">
        <button type="button" onClick={() => setZoom((value) => Math.min(3, value * 1.2))} className={iconButton} aria-label="Zoom in">+</button>
        <button type="button" onClick={() => setZoom((value) => Math.max(1, value / 1.2))} className={iconButton} aria-label="Zoom out">−</button>
        <button type="button" onClick={resetView} className={iconButton} aria-label="Reset view"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></svg></button>
        <button type="button" onClick={toggleFullscreen} className={iconButton} aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5" /></svg></button>
        <button type="button" onClick={() => setModelsOpen(true)} className={iconButton} aria-label="View all house models in 3D"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 3 3 8l9 5 9-5-9-5Z" /><path d="m3 13 9 5 9-5M3 17.5 12 22l9-4.5" /></svg></button>
        <button type="button" onClick={() => setPinsVisible((value) => !value)} className={iconButton} aria-label={pinsVisible ? "Hide pins" : "Show pins"}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" /><circle cx="12" cy="12" r="2.5" /></svg></button>
      </div>

      {/* Status filter and legend */}
      <div className={`absolute right-3 top-[304px] z-20 hidden rounded-xl p-2 sm:block ${glass}`}>
        <p className="mb-1.5 px-1 text-[10px] font-semibold uppercase tracking-wide text-white/65">Status</p>
        <div className="space-y-1">
          {(["All", "Available", "Reserved", "Sold"] as StatusFilter[]).map((item) => (
            <button key={item} type="button" onClick={() => setStatusFilter(item)} aria-pressed={statusFilter === item} className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-semibold ${statusFilter === item ? "bg-white text-[#1C1A17]" : "hover:bg-white/10"}`}>
              {item !== "All" && <i className="h-2.5 w-2.5 rounded-full" style={{ background: STATUS[item].bg }} />}{item}{item !== "All" ? ` (${counts[item]})` : ""}
            </button>
          ))}
        </div>
      </div>

      {/* Synced lot list */}
      {!compact && (
        <div className="absolute left-5 top-32 z-20 hidden sm:block">
          <button type="button" onClick={() => setListVisible((value) => !value)} className={`rounded-lg px-3 py-2 text-xs font-semibold ${glass}`}>Lots · {visibleLots.length} {listVisible ? "Hide" : "Show"}</button>
          {listVisible && (
            <div className={`mt-2 max-h-[52vh] w-64 overflow-hidden rounded-xl ${glass}`}>
              <div className="border-b border-white/15 px-3 py-2 text-xs text-white/65">Select a lot to highlight its pin</div>
              <div className="max-h-[47vh] overflow-y-auto">
                {visibleLots.length === 0 ? <p className="p-4 text-center text-xs text-white/70">No lots match your filters.</p> : visibleLots.map((lot) => (
                  <button key={lot.id} type="button" onClick={() => { dragMoved.current = false; setSelectedId(lot.id); setCardOpen(true); }} aria-current={lot.id === selectedId} className={`flex w-full items-center justify-between gap-2 border-b border-white/10 px-3 py-2 text-left last:border-0 hover:bg-white/10 ${lot.id === selectedId ? "bg-white/15 shadow-[inset_3px_0_0_var(--primary)]" : ""}`}>
                    <span><span className="block text-xs font-semibold">{lotLabel(lot)}</span><span className="block text-[10px] text-white/60">{modelById(lot.modelId).name} · {lot.area} sqm</span></span>
                    <span className="text-right"><span className="block text-xs font-semibold">{formatPeso(lot.price)}</span><i className="ml-auto mt-1 block h-2 w-2 rounded-full" style={{ background: STATUS[lot.status].bg }} /></span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Mobile status legend */}
      <div className={`absolute left-3 top-[94px] z-20 flex gap-2 rounded-lg px-2 py-1.5 sm:hidden ${glass}`}>
        {(["Available", "Reserved", "Sold"] as LotStatus[]).map((item) => <span key={item} className="flex items-center gap-1 text-[9px]"><i className="h-2 w-2 rounded-full" style={{ background: STATUS[item].bg }} />{item}</span>)}
      </div>

      {/* Bottom controls */}
      <div className={`absolute bottom-3 left-1/2 z-30 w-[calc(100%-1.5rem)] max-w-4xl -translate-x-1/2 rounded-2xl p-2.5 sm:bottom-5 sm:p-3 ${glass}`}>
        <div className="grid gap-2 sm:grid-cols-[1.3fr_1fr_1fr_auto] sm:items-end">
          <label className="text-[10px] font-semibold uppercase tracking-wide text-white/65">Lot search<input value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && visibleLots[0]) { setSelectedId(visibleLots[0].id); setCardOpen(true); } }} placeholder="Block / Lot" className="mt-1 w-full rounded-lg border border-white/20 bg-black/35 px-3 py-2 text-sm text-white placeholder:text-white/45 focus:outline-none focus:ring-2 focus:ring-[var(--primary)]" /></label>
          <label className="text-[10px] font-semibold uppercase tracking-wide text-white/65">House model<select value={modelFilter} onChange={(event) => setModelFilter(event.target.value as ModelFilter)} className="mt-1 w-full rounded-lg border border-white/20 bg-[#27231e] px-2 py-2 text-sm text-white"><option value="All">All models</option><option value="A">Model A · Single-storey</option><option value="B">Model B · Two-storey</option><option value="C">Model C · Duplex</option></select></label>
          <label className="text-[10px] font-semibold uppercase tracking-wide text-white/65">Price range<select value={priceFilter} onChange={(event) => setPriceFilter(event.target.value as PriceFilter)} className="mt-1 w-full rounded-lg border border-white/20 bg-[#27231e] px-2 py-2 text-sm text-white"><option>All</option><option>Under ₱4M</option><option>₱4M–₱6M</option><option>Above ₱6M</option></select></label>
          <div className="flex rounded-lg bg-black/35 p-1" role="group" aria-label="Viewer mode">
            {(["aerial", "site", "blueprint"] as ViewMode[]).map((item) => <button key={item} type="button" disabled={item === "blueprint" && !selected} onClick={() => setMode(item)} aria-pressed={mode === item} className={`rounded-md px-2.5 py-2 text-xs font-semibold capitalize disabled:opacity-40 ${mode === item ? "bg-white text-[#1C1A17]" : "text-white hover:bg-white/10"}`}>{item === "site" ? "Site Map" : item}</button>)}
          </div>
        </div>
        {notice && <p className="mt-2 text-center text-xs text-amber-200" role="status">{notice}</p>}
      </div>

      {/* Floating detail card */}
      {selected && selectedModel && selectedProperty && cardOpen && (
        <>
          <button type="button" className="fixed inset-0 z-30 bg-black/35 sm:hidden" onClick={() => setCardOpen(false)} aria-label="Close lot detail backdrop" />
          <aside className={`fixed inset-x-0 bottom-0 z-40 max-h-[82vh] overflow-y-auto rounded-t-3xl p-4 sm:absolute sm:inset-x-auto sm:bottom-auto sm:right-5 sm:top-20 sm:max-h-[calc(100%-10rem)] sm:w-[370px] sm:rounded-2xl ${glass}`} role="dialog" aria-label={`${lotLabel(selected)} details`}>
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/35 sm:hidden" />
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[#2b2924]">
              <ModelRealisticView key={selectedModel.id} modelId={selectedModel.id} label={`${selectedModel.name} ${selectedModel.style}`} toggleClassName="right-2 top-2" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-3 pb-2 pt-8"><p className="font-display text-lg font-bold">{selectedModel.name}</p><p className="text-xs text-white/75">{selectedModel.style}</p></div>
            </div>
            <div className="mt-3 flex items-start justify-between gap-3"><div><p className="text-xs text-white/60">{subdivision.name}</p><h3 className="font-display text-xl font-bold">{lotLabel(selected)}</h3></div><StatusBadge status={selected.status} size="sm" /></div>
            <p className="mt-2 font-display text-2xl font-bold text-[#f0b75d]">{formatPeso(selected.price)}</p>
            <p className="mt-1 text-xs leading-relaxed text-white/70">{selectedModel.blurb}</p>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
              {[["Bedrooms", selected.bedrooms], ["Bathrooms", selected.bathrooms], ["Parking", selectedModel.parking], ["Floor area", `${selected.floorArea} sqm`], ["Lot area", `${selected.area} sqm`], ["Price / sqm", formatPeso(selected.pricePerSqm)]].map(([label, value]) => <div key={String(label)} className="rounded-lg bg-white/10 p-2"><p className="text-[9px] uppercase text-white/50">{label}</p><p className="mt-0.5 font-semibold">{value}</p></div>)}
            </div>
            <div className="mt-4 grid grid-cols-[auto_1fr_auto] gap-2">
              <button type="button" onClick={() => step(-1)} className="rounded-lg border border-white/20 px-3 py-2 text-sm hover:bg-white/10" aria-label="Previous lot">‹</button>
              <button type="button" onClick={() => reserve(selected)} disabled={selected.status !== "Available"} className="rounded-lg bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:bg-white/15 disabled:text-white/65">{selected.status === "Available" ? "Reserve This Lot" : selected.status}</button>
              <button type="button" onClick={() => step(1)} className="rounded-lg border border-white/20 px-3 py-2 text-sm hover:bg-white/10" aria-label="Next lot">›</button>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2"><button type="button" onClick={() => setBlueprintOpen(true)} className="rounded-lg border border-white/25 px-3 py-2 text-xs font-semibold hover:bg-white/10">View Blueprint</button><button type="button" onClick={() => setTourId(selected.id)} className="rounded-lg border border-white/25 px-3 py-2 text-xs font-semibold hover:bg-white/10">Start House Tour</button></div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setPhotosOpen(0)} className="rounded-lg border border-white/25 px-3 py-2 text-xs font-semibold hover:bg-white/10">View House Photos</button>
              <AskAgentButton
                variant="glass"
                label="Ask the Agent"
                className="px-3 py-2 text-xs"
                autoOpen={searchParams.get("ask") === selected.id}
                subject={{ type: "lot", id: selected.id, label: `${subdivision.name} — ${lotLabel(selected)}`, projectName: subdivision.name, agentName: subdivision.agent.name, propertyId: selected.propertyId, price: selected.price, url: `/properties/${property.id}?tab=3d&lot=${selected.id}` }}
              />
            </div>
            {selected.phase === 2 && <p className="mt-2 text-center text-[10px] font-semibold uppercase tracking-wider text-[#f0b75d]">Phase 2 · New release</p>}
            <button type="button" onClick={() => setCardOpen(false)} className="mt-2 w-full rounded-lg px-3 py-2 text-xs font-semibold text-white/65 hover:bg-white/10">Close</button>
          </aside>
        </>
      )}

      {/* Blueprint overlay */}
      {blueprintOpen && selected && selectedModel && (
        <div className="fixed inset-x-0 bottom-0 top-16 z-[70] overflow-y-auto bg-black/70 p-3 backdrop-blur-md sm:p-8" role="dialog" aria-modal="true" aria-label={`Blueprint for ${lotLabel(selected)}`}>
          <div className="mx-auto max-w-5xl"><div className="mb-3 flex justify-end"><button type="button" onClick={() => setBlueprintOpen(false)} className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-[#1C1A17]">Close Blueprint</button></div><PropertyBlueprint id={selected.id} code={`${subdivision.code}-B${selected.block}L${selected.lot}`} title={`${lotLabel(selected)} · ${selectedModel.name}`} model={selectedModel} floorArea={selected.floorArea} lotArea={selected.area} bedrooms={selected.bedrooms} bathrooms={selected.bathrooms} /></div>
        </div>
      )}

      {modelsOpen && (
        <div className="fixed inset-x-0 bottom-0 top-16 z-[75] overflow-y-auto bg-black/70 p-3 backdrop-blur-md sm:p-8" role="dialog" aria-modal="true" aria-label="House models in 3D">
          <div className="mx-auto max-w-5xl overflow-hidden rounded-2xl border border-white/20 bg-[#171512]/90 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 p-4">
              <div><p className="text-[10px] uppercase tracking-[.18em] text-white/60">{subdivision.name}</p><h3 className="font-display text-xl font-bold">House Models · 3D Bird&apos;s-Eye View</h3></div>
              <div className="flex items-center gap-2">
                <div className="flex rounded-lg bg-black/40 p-1" role="tablist" aria-label="House model">
                  {HOUSE_MODELS.map((m) => <button key={m.id} type="button" role="tab" aria-selected={modelsTab === m.id} onClick={() => setModelsTab(m.id)} className={`rounded-md px-3 py-1.5 text-xs font-semibold ${modelsTab === m.id ? "bg-white text-[#1C1A17]" : "text-white hover:bg-white/10"}`}>{m.name}</button>)}
                </div>
                <button type="button" onClick={() => setModelsOpen(false)} aria-label="Close house models" className="h-9 w-9 rounded-lg border border-white/25 hover:bg-white/10">✕</button>
              </div>
            </div>
            {(() => {
              const m = modelById(modelsTab);
              return (
                <div className="grid gap-0 lg:grid-cols-[1fr_300px]">
                  <div className="h-[340px] sm:h-[480px]"><ModelRealisticView key={m.id} modelId={m.id} label={`${m.name} ${m.style}`} /></div>
                  <div className="space-y-3 p-5">
                    <h4 className="font-display text-2xl font-bold">{m.name}</h4>
                    <p className="text-sm text-[#f0b75d]">{m.style}</p>
                    <p className="text-sm leading-relaxed text-white/75">{m.blurb}</p>
                    <div className="grid grid-cols-2 gap-2 text-center text-xs">
                      {[["Floor area", `${m.floorArea} sqm`], ["Storeys", m.storeys], ["Bedrooms", m.bedrooms], ["Bathrooms", m.bathrooms], ["Parking", m.parking], ["Lots using it", lots.filter((l) => l.modelId === m.id).length]].map(([k, v]) => <div key={String(k)} className="rounded-lg bg-white/10 p-2"><p className="text-[9px] uppercase text-white/50">{k}</p><p className="mt-0.5 font-semibold">{v}</p></div>)}
                    </div>
                    <button type="button" onClick={() => { setModelFilter(m.id); setModelsOpen(false); }} className="w-full rounded-lg bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90">Show {m.name} lots on the map</button>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {photosOpen !== null && selectedModel && (
        <GalleryLightbox images={galleryForModel(selectedModel.id).images} index={photosOpen} title={`${selectedModel.name} · ${selectedModel.style}`} onIndex={setPhotosOpen} onClose={() => setPhotosOpen(null)} />
      )}

      {tourLot && <HouseTour lot={tourLot} status={tourLot.status} subdivision={subdivision} onClose={() => setTourId(null)} onReserve={() => reserve(tourLot)} />}
    </div>
  );
}

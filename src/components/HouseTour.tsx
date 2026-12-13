import { Component, ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { formatPeso } from "../data/mockData";
import { Lot, LotStatus, Subdivision, connectedRooms, lotLabel, modelById, tourRooms } from "../data/subdivisions";
import ModelRealisticView from "./ModelRealisticView";
import SmartImage from "./SmartImage";
import { roomPhotoFor } from "../data/modelGallery";

interface Props {
  lot: Lot;
  status: LotStatus;
  subdivision: Subdivision;
  onClose: () => void;
  onReserve: () => void;
}

class RoomBoundary extends Component<{ resetKey: string; children: ReactNode; onRetry: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidUpdate(prev: { resetKey: string }) { if (prev.resetKey !== this.props.resetKey && this.state.failed) this.setState({ failed: false }); }
  render() {
    if (this.state.failed) {
      return (
        <div className="flex h-full flex-col items-center justify-center gap-3 bg-[#1f1b16] p-6 text-center">
          <p className="font-semibold">This room view could not be loaded.</p>
          <p className="text-sm text-white/70">You can continue the tour with another room.</p>
          <button type="button" onClick={() => { this.setState({ failed: false }); this.props.onRetry(); }} className="rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white">Try again</button>
        </div>
      );
    }
    return this.props.children;
  }
}

const shortName = (n: string) => (n.length > 10 ? `${n.slice(0, 9)}…` : n);

export default function HouseTour({ lot, status, subdivision, onClose, onReserve }: Props) {
  const model = modelById(lot.modelId);
  const rooms = useMemo(() => tourRooms(model, lot.floorArea), [model, lot.floorArea]);
  const [idx, setIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [planFloor, setPlanFloor] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const room = rooms[idx] ?? rooms[0];
  const links = useMemo(() => connectedRooms(rooms, room, model), [rooms, room, model]);

  const go = (next: number) => setIdx((next + rooms.length) % rooms.length);
  const goTo = (id: string) => { const i = rooms.findIndex((r) => r.id === id); if (i >= 0) setIdx(i); };

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = overflow; previous?.focus?.(); };
  }, []);

  useEffect(() => {
    setLoading(true);
    const t = window.setTimeout(() => setLoading(false), 350);
    setPlanFloor(room.type === "exterior" ? 0 : room.floor);
    thumbRefs.current[idx]?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
    return () => window.clearTimeout(t);
  }, [idx, retry, room.floor, room.type]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); onClose(); }
      else if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); setIdx((i) => (i + 1) % rooms.length); }
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => (i - 1 + rooms.length) % rooms.length); }
    };
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    window.addEventListener("keydown", onKey);
    document.addEventListener("fullscreenchange", onFs);
    return () => { window.removeEventListener("keydown", onKey); document.removeEventListener("fullscreenchange", onFs); };
  }, [onClose, rooms.length]);

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await dialogRef.current?.requestFullscreen?.();
    } catch { /* fullscreen not permitted */ }
  };

  const center = (r: { x: number; y: number; w: number; d: number }) => ({ x: r.x + r.w / 2, y: r.y + r.d / 2 });
  const arrowAngle = (target: (typeof rooms)[number]) => {
    if (room.type === "exterior") return -90;
    if (target.type === "exterior") return 90;
    if (target.floor !== room.floor) return target.floor > room.floor ? -90 : 90;
    if (!room.rect || !target.rect) return 0;
    const a = center(room.rect); const b = center(target.rect);
    return (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  };

  const floorRooms = rooms.filter((r) => r.rect && r.floor === planFloor);
  const reserveLabel = status === "Available" ? "Reserve This Lot" : status;

  return (
    <div ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label={`House tour of ${lotLabel(lot)}`} className="fixed inset-0 z-[90] flex flex-col bg-[#14110d] text-white outline-none">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-wider text-white/60">House Tour · {subdivision.name}</p>
          <h2 className="truncate font-display text-lg font-semibold">{lotLabel(lot)} · {model.name} {model.style}</h2>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={toggleFullscreen} className="rounded-lg border border-white/25 px-3 py-1.5 text-xs font-semibold hover:bg-white/10">{isFullscreen ? "Exit Fullscreen" : "Fullscreen"}</button>
          <button type="button" onClick={onClose} aria-label="Close house tour" className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/25 text-lg hover:bg-white/10">✕</button>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="grid gap-4 p-3 sm:p-5 lg:h-full lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-black sm:aspect-[2/1] lg:aspect-auto lg:h-full lg:min-h-[320px]">
            <RoomBoundary resetKey={`${room.id}-${retry}`} onRetry={() => setRetry((r) => r + 1)}>
              {room.type === "exterior" ? <ModelRealisticView key={`${room.id}-${retry}`} modelId={model.id} label={`${model.name} ${model.style}`} toggleClassName="right-3 top-3" showLabel={false} /> : <SmartImage key={`${room.id}-${retry}`} src={roomPhotoFor(model.id, room.name, room.type).src} alt={`${room.name} of ${lotLabel(lot)}`} className="h-full w-full" label="Room photo coming soon" />}
            </RoomBoundary>
            {loading && (
              <div className="absolute inset-0 z-10 animate-pulse bg-[#2a251e]" role="status" aria-label="Loading room view">
                <div className="absolute inset-x-10 bottom-16 h-24 rounded-xl bg-white/10" /><div className="absolute left-4 top-4 h-10 w-48 rounded-lg bg-white/10" />
              </div>
            )}
            <div className="absolute left-3 top-3 z-20 rounded-lg bg-black/65 px-3 py-2 backdrop-blur">
              <p className="font-display text-base font-semibold">{room.label}</p>
              <p className="text-xs text-white/80">{room.dims}</p>
            </div>
            <button type="button" onClick={() => go(idx - 1)} aria-label="Previous room" className="absolute left-2 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 hover:bg-black/80"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg></button>
            <button type="button" onClick={() => go(idx + 1)} aria-label="Next room" className="absolute right-2 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 hover:bg-black/80"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg></button>
            {links.length > 0 && (
              <div className="absolute inset-x-12 bottom-3 z-20 flex flex-wrap justify-center gap-2" aria-label="Connected rooms">
                {links.map((target) => (
                  <button key={target.id} type="button" onClick={() => goTo(target.id)} className="flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-[#1C1A17] shadow-lg hover:bg-white" aria-label={`Go to ${target.label}`}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" style={{ transform: `rotate(${arrowAngle(target)}deg)` }} aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                    {target.type === "exterior" ? "Exterior" : target.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <aside className="space-y-3" aria-label="Mini floor plan">
            <div className="rounded-xl bg-white p-3 text-[#1C1A17]">
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">Floor plan</p>
                {model.floors.length > 1 && (
                  <div className="flex rounded-md bg-[var(--secondary)] p-0.5">
                    {model.floors.map((f, i) => <button key={f.name} type="button" aria-pressed={planFloor === i} onClick={() => setPlanFloor(i)} className={`rounded px-2 py-1 text-[11px] font-semibold ${planFloor === i ? "bg-white text-[var(--primary)] shadow-sm" : "text-[var(--muted-foreground)]"}`}>{i === 0 ? "Ground" : "Second"}</button>)}
                  </div>
                )}
              </div>
              <svg viewBox={`-0.6 -0.6 ${model.width + 1.2} ${model.depth + 1.8}`} className="w-full" role="group" aria-label={`Mini floor plan, ${model.floors[planFloor]?.name ?? "Ground Floor"}`}>
                <rect x="0" y="0" width={model.width} height={model.depth} fill="#f5f1e8" stroke="#1C1A17" strokeWidth=".15" />
                {floorRooms.map((r) => {
                  const rect = r.rect!;
                  const active = r.id === room.id;
                  return (
                    <g key={r.id} role="button" tabIndex={0} aria-label={`Go to ${r.label}`} aria-current={active} onClick={() => goTo(r.id)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); goTo(r.id); } }} style={{ cursor: "pointer", outline: "none" }}>
                      <rect x={rect.x} y={rect.y} width={rect.w} height={rect.d} fill={active ? "#f3d9a4" : "#fff"} stroke="#8a7d6b" strokeWidth=".08" />
                      <text x={rect.x + rect.w / 2} y={rect.y + rect.d / 2} textAnchor="middle" dominantBaseline="middle" fontSize=".52" fill="#1C1A17">{shortName(r.name)}</text>
                    </g>
                  );
                })}
                {(() => {
                  const target = room.type === "exterior" ? { x: model.width / 2, y: model.depth + 0.55 } : room.rect && room.floor === planFloor ? center(room.rect) : null;
                  if (!target) return null;
                  return (
                    <g aria-hidden="true">
                      <circle cx={target.x} cy={target.y} r=".55" fill="#C9903A" opacity=".35"><animate attributeName="r" values=".4;.9;.4" dur="1.8s" repeatCount="indefinite" /></circle>
                      <circle cx={target.x} cy={target.y} r=".3" fill="#C9903A" stroke="#fff" strokeWidth=".1" />
                      <text x={target.x} y={target.y - 0.7} textAnchor="middle" fontSize=".5" fontWeight="700" fill="#7a4b0a">You are here</text>
                    </g>
                  );
                })()}
              </svg>
            </div>
            <div className="rounded-xl bg-white/10 p-3 text-sm">
              <p className="text-white/70">Room {idx + 1} of {rooms.length}</p>
              <p className="mt-1 font-semibold">{room.label}</p>
              <p className="text-xs text-white/70">{room.dims}</p>
              <p className="mt-2 text-xs text-white/60">Use ← → keys to move between rooms. Press Esc to close.</p>
            </div>
          </aside>
        </div>
      </div>

      <div className="border-t border-white/10 px-3 py-2" role="tablist" aria-label="Rooms">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {rooms.map((r, i) => (
            <button key={r.id} ref={(el) => { thumbRefs.current[i] = el; }} type="button" role="tab" aria-selected={i === idx} onClick={() => setIdx(i)} className={`w-28 flex-none overflow-hidden rounded-lg border-2 text-left ${i === idx ? "border-[var(--primary)]" : "border-transparent opacity-80 hover:opacity-100"}`}>
              <SmartImage src={roomPhotoFor(model.id, r.name, r.type).src} alt="" className="aspect-[2/1] bg-black" />
              <p className="truncate bg-white/10 px-1.5 py-1 text-[10px] font-semibold">{r.label}</p>
            </button>
          ))}
        </div>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-4 py-3">
        <p className="text-sm"><span className="text-white/70">{lotLabel(lot)} · {lot.area} sqm ·</span> <strong>{formatPeso(lot.price)}</strong></p>
        <button type="button" onClick={onReserve} disabled={status !== "Available"} className="rounded-lg bg-[var(--primary)] px-6 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:bg-white/20 disabled:text-white/70">{reserveLabel}</button>
      </footer>
    </div>
  );
}

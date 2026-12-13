import { useEffect, useId, useRef, useState } from "react";
import { HouseModel, dimScale, fmtM } from "../data/subdivisions";

interface Props {
  id: string;
  code: string;
  title: string;
  model: HouseModel;
  floorArea: number;
  lotArea: number;
  bedrooms: number;
  bathrooms: number;
  compact?: boolean;
}

export default function PropertyBlueprint({ code, title, model, floorArea, lotArea, bedrooms, bathrooms, compact = false }: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [floorIdx, setFloorIdx] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [fullscreen, setFullscreen] = useState(false);
  const [message, setMessage] = useState("");
  const svgRef = useRef<SVGSVGElement>(null);

  const floor = model.floors[floorIdx] ?? model.floors[0];
  const k = dimScale(model, floorArea);
  const s = Math.min(640 / model.width, 400 / model.depth);
  const ox = 110 + (640 - model.width * s) / 2;
  const oy = 120;
  const unit = s / k; // px per displayed metre

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setFullscreen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fullscreen]);

  const serialize = () => svgRef.current ? new XMLSerializer().serializeToString(svgRef.current) : null;

  const downloadPng = () => {
    const source = serialize();
    if (!source) return;
    const url = URL.createObjectURL(new Blob([source], { type: "image/svg+xml;charset=utf-8" }));
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 1760;
      canvas.height = 1240;
      const ctx = canvas.getContext("2d");
      if (!ctx) { setMessage("Your browser could not create the PNG."); URL.revokeObjectURL(url); return; }
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        if (blob) {
          const a = document.createElement("a");
          a.href = URL.createObjectURL(blob);
          a.download = `${code}-${floor.name.replace(/\s/g, "-").toLowerCase()}-blueprint.png`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 1000);
          setMessage("Blueprint PNG downloaded.");
        }
        URL.revokeObjectURL(url);
      }, "image/png");
    };
    image.onerror = () => { setMessage("Could not render the blueprint image."); URL.revokeObjectURL(url); };
    image.src = url;
  };

  const downloadPdf = () => {
    const source = serialize();
    if (!source) return;
    const popup = window.open("", "_blank", "width=1000,height=760");
    if (!popup) { setMessage("Pop-ups are blocked. Allow pop-ups to save the PDF."); return; }
    popup.document.write(`<!doctype html><title>${code} Blueprint</title><style>@page{size:landscape;margin:8mm}body{margin:0}svg{width:100%;height:auto}</style>${source}`);
    popup.document.close();
    popup.focus();
    setTimeout(() => popup.print(), 300);
  };

  const btn = "rounded-lg border border-[var(--border)] bg-white px-3 py-1.5 text-xs font-semibold hover:bg-[var(--muted)]";

  return (
    <div className={fullscreen ? "fixed inset-0 z-[95] overflow-auto bg-white p-3 sm:p-8" : ""}>
      <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] p-3">
          <div className="flex rounded-lg bg-[var(--secondary)] p-1" role="group" aria-label="Floor level">
            {model.floors.map((f, i) => (
              <button key={f.name} type="button" aria-pressed={floorIdx === i} onClick={() => setFloorIdx(i)} className={`rounded-md px-3 py-1.5 text-xs font-semibold ${floorIdx === i ? "bg-white text-[var(--primary)] shadow-sm" : "text-[var(--muted-foreground)]"}`}>{f.name}</button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setZoom((z) => Math.min(1.6, z + 0.15))} className={btn} aria-label="Zoom in">Zoom +</button>
            <button type="button" onClick={() => setZoom((z) => Math.max(0.7, z - 0.15))} className={btn} aria-label="Zoom out">Zoom −</button>
            <button type="button" onClick={() => setFullscreen((v) => !v)} className={btn}>{fullscreen ? "Exit Fullscreen" : "Fullscreen"}</button>
            <button type="button" onClick={downloadPng} className="rounded-lg bg-[var(--primary)] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90">Download PNG</button>
            <button type="button" onClick={downloadPdf} className="rounded-lg border border-[var(--primary)] px-3 py-1.5 text-xs font-semibold text-[var(--primary)] hover:bg-amber-50">Download PDF</button>
          </div>
        </div>
        {message && <p className="border-b border-[var(--border)] bg-amber-50 px-3 py-2 text-xs text-amber-900" role="status">{message}</p>}

        <div className={compact ? "" : "grid lg:grid-cols-[1fr_230px]"}>
          <div className="overflow-auto bg-[#123f70] p-2 sm:p-4">
            <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 620" className={`mx-auto max-w-none ${compact ? "w-full" : "w-full min-w-[560px]"}`} style={{ transform: `scale(${zoom})`, transformOrigin: "top center", transition: "transform .2s" }} role="img" aria-label={`${title} ${floor.name} blueprint`}>
              <defs><pattern id={`g${uid}`} width={unit} height={unit} patternUnits="userSpaceOnUse" x={ox} y={oy}><path d={`M${unit} 0H0V${unit}`} fill="none" stroke="#4f78a0" strokeWidth=".6" /></pattern></defs>
              <rect width="880" height="620" fill="#123f70" />
              <rect width="880" height="620" fill={`url(#g${uid})`} />
              <text x="40" y="40" fill="#fff" fontSize="20" fontFamily="Playfair Display, serif">{title}</text>
              <text x="40" y="62" fill="#b9d5ed" fontSize="13">{model.name} · {model.style} · {floor.name}</text>
              {/* overall dimensions */}
              <g stroke="#fff" fill="#fff" strokeWidth="1.5">
                <path d={`M${ox} ${oy - 22}H${ox + model.width * s}M${ox} ${oy - 28}V${oy - 16}M${ox + model.width * s} ${oy - 28}V${oy - 16}`} />
                <text x={ox + (model.width * s) / 2} y={oy - 30} textAnchor="middle" fontSize="12" stroke="none">{fmtM(model.width * k)} m</text>
                <path d={`M${ox - 22} ${oy}V${oy + model.depth * s}M${ox - 28} ${oy}H${ox - 16}M${ox - 28} ${oy + model.depth * s}H${ox - 16}`} />
                <text transform={`translate(${ox - 30} ${oy + (model.depth * s) / 2}) rotate(-90)`} textAnchor="middle" fontSize="12" stroke="none">{fmtM(model.depth * k)} m</text>
              </g>
              <g fill="none" stroke="#fff" strokeWidth="3">
                {floor.rooms.map((r) => <rect key={r.name} x={ox + r.x * s} y={oy + r.y * s} width={r.w * s} height={r.d * s} />)}
                <rect x={ox} y={oy} width={model.width * s} height={model.depth * s} strokeWidth="6" />
              </g>
              {floor.rooms.map((r) => {
                const cx = ox + (r.x + r.w / 2) * s;
                const cy = oy + (r.y + r.d / 2) * s;
                return (
                  <g key={`t-${r.name}`} fontFamily="Outfit, sans-serif" textAnchor="middle">
                    <text x={cx} y={cy} fill="#fff" fontSize={r.w * s < 100 ? 11 : 14} fontWeight="500">{r.name}</text>
                    <text x={cx} y={cy + 16} fill="#b9d5ed" fontSize="10.5">{fmtM(r.w * k)} × {fmtM(r.d * k)} m</text>
                  </g>
                );
              })}
              {/* door arcs on first two rooms for plan feel */}
              <g stroke="#fff" strokeWidth="1.5" fill="none" opacity=".8">
                {floor.rooms.slice(0, 3).map((r) => <path key={`d-${r.name}`} d={`M${ox + r.x * s + 10} ${oy + (r.y + r.d) * s}a22 22 0 0 1 22 -22`} />)}
              </g>
              {/* north arrow */}
              <g transform="translate(800 80)" fill="#fff"><path d="M0 40L14 0l14 40-14-9Z" /><text x="14" y="58" textAnchor="middle" fontSize="13">N</text></g>
              {/* scale bar */}
              <g transform="translate(620 566)" stroke="#fff" fill="#fff"><path d={`M0 0H${4 * unit}M0 -5V5M${2 * unit} -5V5M${4 * unit} -5V5`} strokeWidth="2.5" /><text x={2 * unit} y="22" textAnchor="middle" fontSize="11" stroke="none">0 · 2 · 4 m</text></g>
              {/* legend */}
              <g transform="translate(40 540)" fill="#fff" fontSize="11"><rect x="-8" y="-8" width="170" height="72" fill="#0d3156" stroke="#4f78a0" /><path d="M0 8H28" stroke="#fff" strokeWidth="5" /><text x="38" y="12">Wall</text><path d="M0 28H28" stroke="#fff" strokeWidth="2" /><text x="38" y="32">Room boundary</text><path d="M0 48H28" stroke="#4f78a0" strokeWidth="2" /><text x="38" y="52">Grid · 1 metre</text></g>
            </svg>
          </div>
          {!compact && (
            <aside className="space-y-3 bg-[#f5f8fb] p-5 text-sm" aria-label="Blueprint summary">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">House summary</p>
              {[["Floor area", `${floorArea} sqm`], ["Lot area", `${lotArea} sqm`], ["Bedrooms", bedrooms], ["Bathrooms", bathrooms], ["Parking", `${model.parking} slot${model.parking === 1 ? "" : "s"}`], ["Storeys", model.storeys]].map(([label, value]) => (
                <div key={String(label)} className="flex justify-between gap-3"><span className="text-[var(--muted-foreground)]">{label}</span><strong>{value}</strong></div>
              ))}
            </aside>
          )}
        </div>
        {compact && (
          <div className="grid grid-cols-3 gap-2 border-t border-[var(--border)] bg-[#f5f8fb] p-3 text-center text-xs">
            {[["Floor", `${floorArea} sqm`], ["Lot", `${lotArea} sqm`], ["Beds / Baths", `${bedrooms} / ${bathrooms}`]].map(([l, v]) => <div key={l}><p className="text-[var(--muted-foreground)]">{l}</p><p className="font-semibold">{v}</p></div>)}
          </div>
        )}
      </div>
    </div>
  );
}

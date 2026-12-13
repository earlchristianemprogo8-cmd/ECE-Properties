import { useState } from "react";
import { galleryForModel } from "../data/modelGallery";
import { HouseModel } from "../data/subdivisions";
import SmartImage from "./SmartImage";

type View = "aerial" | "exterior";

interface Props {
  modelId: HouseModel["id"];
  label: string;
  /** Extra classes for the toggle (e.g. to keep it clear of overlay text). */
  toggleClassName?: string;
  showLabel?: boolean;
}

/** Photorealistic aerial and front renders of a house model. */
export default function ModelRealisticView({ modelId, label, toggleClassName = "bottom-2 right-2", showLabel = true }: Props) {
  const [view, setView] = useState<View>("aerial");
  const gallery = galleryForModel(modelId);
  const photo = gallery.images.find((image) => image.key === (view === "exterior" ? "exterior" : "aerial")) ?? gallery.images[0];

  return (
    <div className="relative h-full w-full">
      <SmartImage key={photo.src} src={photo.src} alt={photo.alt} className="h-full w-full" label={`${label} render coming soon`} />
      {showLabel && <span className="pointer-events-none absolute left-2 top-2 rounded-md bg-black/55 px-2 py-1 text-[10px] font-semibold text-white backdrop-blur">{view === "aerial" ? "Aerial view" : "Front view"}</span>}
      <div className={`absolute z-10 flex rounded-lg bg-black/60 p-0.5 text-[10px] font-semibold text-white backdrop-blur ${toggleClassName}`} role="group" aria-label={`${label} view`}>
        {([["aerial", "Aerial"], ["exterior", "Front"]] as [View, string][]).map(([key, text]) => (
          <button key={key} type="button" onClick={() => setView(key)} aria-pressed={view === key} className={`rounded-md px-2 py-1 ${view === key ? "bg-white text-[#1C1A17]" : "hover:bg-white/15"}`}>{text}</button>
        ))}
      </div>
    </div>
  );
}

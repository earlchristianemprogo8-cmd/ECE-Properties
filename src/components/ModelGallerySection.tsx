import { ReactNode } from "react";
import { formatPeso } from "../data/mockData";
import { galleryForModel } from "../data/modelGallery";
import { HouseModel } from "../data/subdivisions";
import GalleryCarousel from "./GalleryCarousel";

interface Props {
  modelId: HouseModel["id"];
  lotArea: number;
  floorArea: number;
  bedrooms: number;
  bathrooms: number;
  parking: number;
  price: number;
  action?: ReactNode;
}

export default function ModelGallerySection({ modelId, lotArea, floorArea, bedrooms, bathrooms, parking, price, action }: Props) {
  const gallery = galleryForModel(modelId);
  const title = `${gallery.title} · ${gallery.style}`;
  return (
    <section aria-labelledby="model-gallery-heading" className="rounded-xl border border-[var(--border)] bg-white p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">House Model Gallery</p>
          <h2 id="model-gallery-heading" className="font-display text-2xl font-bold">{title}</h2>
          <p className="text-sm text-[var(--muted-foreground)]">Exterior, aerial, interiors and floor plan of this house model.</p>
        </div>
        {action}
      </div>
      <GalleryCarousel images={gallery.images} title={title} />
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          ["Lot Area", `${lotArea} sqm`],
          ["Floor Area", `${floorArea} sqm`],
          ["Bedrooms", bedrooms],
          ["Bathrooms", bathrooms],
          ["Parking", `${parking} slot${parking === 1 ? "" : "s"}`],
          ["Price", formatPeso(price)],
        ].map(([label, value]) => (
          <div key={String(label)} className="rounded-xl bg-[var(--secondary)] p-3">
            <p className="text-xs text-[var(--muted-foreground)]">{label}</p>
            <p className={`mt-1 text-sm font-semibold ${label === "Price" ? "text-[var(--primary)]" : ""}`}>{value}</p>
          </div>
        ))}
      </div>
      <div className="mt-5">
        <h3 className="text-sm font-semibold">Inclusions</h3>
        <ul className="mt-2 grid gap-2 sm:grid-cols-2">
          {gallery.inclusions.map((item) => (
            <li key={item} className="flex items-center gap-2 text-sm"><span className="flex h-5 w-5 flex-none items-center justify-center rounded-full bg-[#D1FAE5] text-xs font-bold text-[#065F46]" aria-hidden="true">✓</span>{item}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

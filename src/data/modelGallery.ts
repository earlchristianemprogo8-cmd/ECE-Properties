import { HouseModel } from "./subdivisions";

/**
 * Photo manifest for each house model. Images live in /public/assets/models/{folder}/
 * and are served from /assets/models/{folder}/. Replace a file with the same name to swap a photo.
 */
export interface GalleryImage {
  key: string;
  label: string;
  src: string;
  alt: string;
}

export interface ModelGallery {
  modelId: HouseModel["id"];
  folder: string;
  title: string;
  style: string;
  inclusions: string[];
  images: GalleryImage[];
}

const VIEWS: { key: string; label: string; file: string }[] = [
  { key: "exterior", label: "Front Exterior", file: "exterior-front.jpg" },
  { key: "aerial", label: "Aerial / Bird's-Eye", file: "aerial.jpg" },
  { key: "living", label: "Living Room", file: "living-room.jpg" },
  { key: "kitchen", label: "Kitchen", file: "kitchen.jpg" },
  { key: "bedroom", label: "Master Bedroom", file: "bedroom.jpg" },
  { key: "bathroom", label: "Bathroom", file: "bathroom.jpg" },
  { key: "floor-plan", label: "Floor Plan", file: "floor-plan.jpg" },
];

const build = (modelId: HouseModel["id"], folder: string, title: string, style: string, inclusions: string[]): ModelGallery => ({
  modelId,
  folder,
  title,
  style,
  inclusions,
  images: VIEWS.map((view) => ({
    key: view.key,
    label: view.label,
    src: `/assets/models/${folder}/${view.file}`,
    alt: `${title} ${style.toLowerCase()} house — ${view.label.toLowerCase()}`,
  })),
});

export const MODEL_GALLERIES: Record<HouseModel["id"], ModelGallery> = {
  A: build("A", "model-a", "Model A", "Single-storey", [
    "Terracotta clay roof tiles",
    "Covered carport for 1 vehicle",
    "Ceramic tile flooring throughout",
    "Kitchen counter with sink and range hood",
    "Complete bathroom fixtures",
    "Perimeter fence and front gate",
  ]),
  B: build("B", "model-b", "Model B", "Two-storey", [
    "Enclosed garage with roll-up door",
    "Second-floor balcony with glass railing",
    "Porcelain tile ground floor, wood-finish upper floor",
    "Kitchen island with quartz countertop",
    "Two complete toilet and bath",
    "Provision for air-conditioning in all bedrooms",
  ]),
  C: build("C", "model-c", "Model C", "Duplex", [
    "Two mirrored units with separate entrances",
    "Two covered carports",
    "Firewall between units",
    "Ceramic tile flooring and painted finish",
    "Kitchen counter per unit",
    "Individual electric and water meters",
  ]),
};

export const galleryForModel = (modelId: HouseModel["id"]) => MODEL_GALLERIES[modelId] ?? MODEL_GALLERIES.A;

/** Photo for a House Tour room, matched by room name within the model's folder. */
export function roomPhotoFor(modelId: HouseModel["id"], roomName: string, roomType: string): GalleryImage {
  const gallery = galleryForModel(modelId);
  const n = roomName.toLowerCase();
  const file =
    roomType === "exterior" ? "exterior-front" :
    n.includes("foyer") || n.includes("stair") ? "foyer-stairs" :
    n.includes("utility") ? "utility" :
    n.includes("upper hall") ? "upper-hall" :
    n.includes("balcony") || n.includes("terrace") ? "balcony" :
    n.includes("garage") ? "garage" :
    n.includes("carport") ? "carport" :
    roomType === "dining" ? "dining" :
    roomType === "kitchen" ? "kitchen" :
    roomType === "bedroom" ? "bedroom" :
    roomType === "bathroom" ? "bathroom" :
    "living-room";
  return { key: file, label: roomName, src: `/assets/models/${gallery.folder}/${file}.jpg`, alt: `${gallery.title} ${roomName.toLowerCase()}` };
}

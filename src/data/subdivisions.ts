import { useSyncExternalStore } from "react";
import { PROPERTIES, Property } from "./mockData";

export type LotStatus = "Available" | "Reserved" | "Sold";
export type RoomType = "living" | "dining" | "kitchen" | "bedroom" | "bathroom" | "garage" | "other";
export type TourRoomType = RoomType | "exterior";

export interface BlueprintRoom { name: string; x: number; y: number; w: number; d: number }
export interface BlueprintFloor { name: string; rooms: BlueprintRoom[] }
export interface HouseModel {
  id: "A" | "B" | "C";
  name: string;
  style: string;
  blurb: string;
  storeys: number;
  floorArea: number;
  bedrooms: number;
  bathrooms: number;
  parking: number;
  width: number;
  depth: number;
  floors: BlueprintFloor[];
  stairs?: [string, string];
}

export interface Lot {
  id: string;
  subdivisionId: string;
  block: number;
  lot: number;
  area: number;
  pricePerSqm: number;
  price: number;
  status: LotStatus;
  modelId: HouseModel["id"];
  floorArea: number;
  bedrooms: number;
  bathrooms: number;
  propertyId?: string;
  /** Development phase; lots without a value belong to Phase 1. */
  phase?: number;
}

export interface Subdivision {
  id: string;
  code: string;
  name: string;
  project: string;
  city: string;
  coords: { lat: number; lng: number } | null;
  gate: string;
  roads: string[];
  amenities: string[];
  agent: { name: string; phone: string; email: string };
  basePsm: number;
  seed: number;
  lots: Lot[];
}

const room = (name: string, x: number, y: number, w: number, d: number): BlueprintRoom => ({ name, x, y, w, d });

export const HOUSE_MODELS: HouseModel[] = [
  {
    id: "A", name: "Model A", style: "Single-storey", storeys: 1, floorArea: 63, bedrooms: 2, bathrooms: 1, parking: 1, width: 12, depth: 7,
    blurb: "Compact single-storey home with an open living and dining area and a covered carport.",
    floors: [{ name: "Ground Floor", rooms: [
      room("Living", 0, 0, 4, 3.5), room("Dining", 4, 0, 2.5, 3.5), room("Kitchen", 6.5, 0, 2.5, 3.5),
      room("Bedroom 1", 0, 3.5, 3.5, 3.5), room("T&B", 3.5, 3.5, 2, 3.5), room("Bedroom 2", 5.5, 3.5, 3.5, 3.5),
      room("Carport", 9, 0, 3, 7),
    ] }],
  },
  {
    id: "B", name: "Model B", style: "Two-storey", storeys: 2, floorArea: 90, bedrooms: 3, bathrooms: 2, parking: 2, width: 12, depth: 7.5,
    blurb: "Two-storey family home with a private upper floor, balcony and an enclosed garage.",
    stairs: ["Foyer & Stairs", "Upper Hall"],
    floors: [
      { name: "Ground Floor", rooms: [
        room("Living", 0, 0, 4, 4), room("Dining", 4, 0, 2.5, 4), room("Kitchen", 6.5, 0, 2.5, 4),
        room("T&B", 0, 4, 2, 3.5), room("Foyer & Stairs", 2, 4, 4, 3.5), room("Utility", 6, 4, 3, 3.5),
        room("Garage", 9, 0, 3, 7.5),
      ] },
      { name: "Second Floor", rooms: [
        room("Primary Bedroom", 0, 0, 3.5, 4), room("Bedroom 2", 3.5, 0, 3, 4), room("Bedroom 3", 6.5, 0, 2.5, 4),
        room("T&B", 0, 4, 2.5, 3.5), room("Upper Hall", 2.5, 4, 4, 3.5), room("Balcony", 6.5, 4, 2.5, 3.5),
      ] },
    ],
  },
  {
    id: "C", name: "Model C", style: "Duplex", storeys: 1, floorArea: 96, bedrooms: 4, bathrooms: 2, parking: 2, width: 12, depth: 10,
    blurb: "Side-by-side duplex with two mirrored units, each with its own entrance and carport.",
    floors: [{ name: "Ground Floor", rooms: [
      room("Living A", 0, 0, 3, 4), room("Dining/Kit A", 3, 0, 3, 4), room("T&B A", 0, 4, 2, 4), room("Bedroom 1A", 2, 4, 2, 4), room("Bedroom 2A", 4, 4, 2, 4), room("Carport A", 0, 8, 6, 2),
      room("Living B", 6, 0, 3, 4), room("Dining/Kit B", 9, 0, 3, 4), room("T&B B", 6, 4, 2, 4), room("Bedroom 1B", 8, 4, 2, 4), room("Bedroom 2B", 10, 4, 2, 4), room("Carport B", 6, 8, 6, 2),
    ] }],
  },
];

export const modelById = (id: HouseModel["id"]): HouseModel => HOUSE_MODELS.find((m) => m.id === id) ?? HOUSE_MODELS[0];

export function roomTypeOf(name: string): RoomType {
  const n = name.toLowerCase();
  if (n.includes("living")) return "living";
  if (n.includes("dining")) return "dining";
  if (n.includes("kitchen")) return "kitchen";
  if (n.includes("bed")) return "bedroom";
  if (n.includes("t&b") || n.includes("bath")) return "bathroom";
  if (n.includes("garage") || n.includes("carport")) return "garage";
  return "other";
}

/** Enclosed floor area of the schematic (excludes garage/carport/balcony). */
export function enclosedArea(model: HouseModel): number {
  return model.floors.reduce((sum, floor) => sum + floor.rooms
    .filter((r) => roomTypeOf(r.name) !== "garage" && !r.name.toLowerCase().includes("balcony"))
    .reduce((s, r) => s + r.w * r.d, 0), 0);
}

/** Factor that makes displayed dimensions match a lot's actual floor area. */
export const dimScale = (model: HouseModel, floorArea: number) => Math.sqrt(Math.max(1, floorArea) / enclosedArea(model));
export const fmtM = (n: number) => n.toFixed(1);

export interface TourRoom {
  id: string;
  name: string;
  label: string;
  type: TourRoomType;
  floor: number;
  rect: BlueprintRoom | null;
  dims: string;
}

const RANK: Record<TourRoomType, number> = { exterior: 0, living: 1, dining: 2, kitchen: 3, other: 4, bedroom: 5, bathroom: 6, garage: 7 };

export function tourRooms(model: HouseModel, floorArea: number): TourRoom[] {
  const k = dimScale(model, floorArea);
  const list: TourRoom[] = [{ id: "exterior", name: "Exterior", label: "Exterior", type: "exterior", floor: 0, rect: null, dims: `${fmtM(model.width * k)} m × ${fmtM(model.depth * k)} m footprint` }];
  model.floors.forEach((floor, fi) => floor.rooms.forEach((rm) => list.push({
    id: `${fi}-${rm.name}`,
    name: rm.name,
    label: model.floors.length > 1 ? `${rm.name} · ${fi === 0 ? "GF" : "2F"}` : rm.name,
    type: roomTypeOf(rm.name),
    floor: fi,
    rect: rm,
    dims: `${fmtM(rm.w * k)} m × ${fmtM(rm.d * k)} m`,
  })));
  return list.sort((a, b) => RANK[a.type] - RANK[b.type]);
}

function touches(a: BlueprintRoom, b: BlueprintRoom) {
  const eps = 0.01;
  const xo = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const yo = Math.min(a.y + a.d, b.y + b.d) - Math.max(a.y, b.y);
  const sideX = Math.abs(a.x + a.w - b.x) < eps || Math.abs(b.x + b.w - a.x) < eps;
  const sideY = Math.abs(a.y + a.d - b.y) < eps || Math.abs(b.y + b.d - a.y) < eps;
  return (sideX && yo > 0.2) || (sideY && xo > 0.2);
}

export function connectedRooms(rooms: TourRoom[], current: TourRoom, model: HouseModel): TourRoom[] {
  const exterior = rooms.find((r) => r.type === "exterior");
  if (current.type === "exterior") return rooms.filter((r) => r.floor === 0 && (r.type === "living" || r.type === "garage"));
  const out = rooms.filter((r) => r.id !== current.id && r.rect && current.rect && r.floor === current.floor && touches(r.rect, current.rect));
  if (model.stairs) {
    const [down, up] = model.stairs;
    const target = current.name === down && current.floor === 0 ? rooms.find((r) => r.name === up && r.floor === 1)
      : current.name === up && current.floor === 1 ? rooms.find((r) => r.name === down && r.floor === 0) : undefined;
    if (target) out.push(target);
  }
  if (exterior && current.floor === 0 && (current.type === "living" || current.type === "garage")) out.push(exterior);
  return out.slice(0, 5);
}

/* ---------- Subdivisions and lots ---------- */

const LINKS: Record<string, { sub: string; block: number; lot: number; model: HouseModel["id"] }> = {
  p001: { sub: "gm", block: 2, lot: 3, model: "B" },
  p002: { sub: "gm", block: 5, lot: 1, model: "B" },
  p005: { sub: "gm", block: 3, lot: 4, model: "B" },
  p003: { sub: "hr", block: 1, lot: 3, model: "B" },
  p004: { sub: "gv", block: 4, lot: 2, model: "A" },
};

const BASE: Omit<Subdivision, "lots">[] = [
  { id: "gm", code: "GM", name: "ECE Green Meadows", project: "ECE Green Meadows", city: "Silay", coords: { lat: 10.796, lng: 122.968 }, gate: "Main Gate", roads: ["Mahogany Road", "Narra Street", "Acacia Street", "Molave Lane", "Dao Street"], amenities: ["Clubhouse", "Basketball Court", "Playground", "Community Park"], agent: { name: "Carlos Reyes", phone: "+63 912 111 2222", email: "carlos@eceproperties.ph" }, basePsm: 36000, seed: 0 },
  { id: "hr", code: "HR", name: "ECE Hillside Residences", project: "ECE Hillside Residences", city: "Tagaytay", coords: null, gate: "Main Gate", roads: ["Mahogany Road", "Narra Street", "Acacia Street", "Molave Lane", "Dao Street"], amenities: ["Clubhouse", "Basketball Court", "Playground", "Community Park"], agent: { name: "Jose Castillo", phone: "+63 914 333 4444", email: "jose.c@eceproperties.ph" }, basePsm: 38000, seed: 3 },
  { id: "gv", code: "GV", name: "ECE Garden Villas", project: "ECE Garden Villas", city: "Bacolod", coords: { lat: 10.682, lng: 122.953 }, gate: "Main Gate", roads: ["Mahogany Road", "Narra Street", "Acacia Street", "Molave Lane", "Dao Street"], amenities: ["Clubhouse", "Basketball Court", "Playground", "Community Park"], agent: { name: "Maria dela Rosa", phone: "+63 915 444 5555", email: "maria.d@eceproperties.ph" }, basePsm: 34000, seed: 5 },
];

const PHASE_TWO_CITIES = new Set(["Silay", "Talisay", "Bacolod"]);

function buildLots(sub: Omit<Subdivision, "lots">): Lot[] {
  const lots: Lot[] = [];
  for (let b = 1; b <= 6; b++) {
    for (let l = 1; l <= 5; l++) {
      const model = HOUSE_MODELS[(b + l + sub.seed) % 3];
      const area = 100 + ((b * 7 + l * 13 + sub.seed) % 9) * 10;
      const pricePerSqm = sub.basePsm + ((b * 5 + l * 11 + sub.seed) % 7) * 750;
      const v = (b * 3 + l * 5 + sub.seed) % 9;
      lots.push({
        id: `${sub.id}-b${b}-l${l}`, subdivisionId: sub.id, block: b, lot: l, area, pricePerSqm, price: area * pricePerSqm,
        status: v < 5 ? "Available" : v < 7 ? "Reserved" : "Sold",
        modelId: model.id, floorArea: model.floorArea, bedrooms: model.bedrooms, bathrooms: model.bathrooms,
      });
    }
  }
  // Phase 2 expansion (Blocks 7–8) for the Silay–Bacolod subdivisions; Phase 1 lots above are unchanged.
  if (PHASE_TWO_CITIES.has(sub.city)) {
    for (let b = 7; b <= 8; b++) {
      for (let l = 1; l <= 6; l++) {
        const model = HOUSE_MODELS[(b + l + sub.seed) % 3];
        const area = 110 + ((b * 5 + l * 7 + sub.seed) % 8) * 10;
        const pricePerSqm = sub.basePsm + ((b * 3 + l * 9 + sub.seed) % 6) * 800;
        const v = (b * 2 + l * 7 + sub.seed) % 10;
        lots.push({
          id: `${sub.id}-b${b}-l${l}`, subdivisionId: sub.id, block: b, lot: l, area, pricePerSqm, price: area * pricePerSqm,
          status: v < 6 ? "Available" : v < 8 ? "Reserved" : "Sold",
          modelId: model.id, floorArea: model.floorArea, bedrooms: model.bedrooms, bathrooms: model.bathrooms, phase: 2,
        });
      }
    }
  }
  Object.entries(LINKS).filter(([, link]) => link.sub === sub.id).forEach(([propertyId, link]) => {
    const property = PROPERTIES.find((p) => p.id === propertyId);
    const target = lots.find((x) => x.block === link.block && x.lot === link.lot);
    if (!property || !target) return;
    Object.assign(target, {
      area: property.lotArea ?? target.area, price: property.price, pricePerSqm: property.pricePerSqm ?? target.pricePerSqm,
      status: property.status, modelId: link.model, floorArea: property.area, bedrooms: property.bedrooms, bathrooms: property.bathrooms, propertyId,
    });
  });
  return lots;
}

export const SUBDIVISIONS: Subdivision[] = BASE.map((sub) => ({ ...sub, lots: buildLots(sub) }));

export const subdivisionById = (id: string) => SUBDIVISIONS.find((s) => s.id === id);
export const subdivisionForProject = (project: string) => SUBDIVISIONS.find((s) => s.project === project);
export const lotById = (id: string | null | undefined) => id ? SUBDIVISIONS.flatMap((s) => s.lots).find((l) => l.id === id) : undefined;
export const lotForProperty = (propertyId: string) => SUBDIVISIONS.flatMap((s) => s.lots).find((l) => l.propertyId === propertyId);
export const lotIdForProperty = (propertyId: string) => lotForProperty(propertyId)?.id;
export const lotLabel = (lot: Lot) => `Block ${lot.block} · Lot ${lot.lot}`;

/* ---------- Shared live reservation store ---------- */

const KEY = "ece-reserved-keys";
function load(): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
  } catch { return []; }
}
let reserved: string[] = load();
let version = 0;
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };

export function reserveKeys(keys: string[]) {
  reserved = [...new Set([...reserved, ...keys])];
  try { localStorage.setItem(KEY, JSON.stringify(reserved)); } catch { /* storage unavailable */ }
  version += 1;
  listeners.forEach((fn) => fn());
}

/** True when a key (property, lot or unit id) has been reserved through the reservation flow. */
export const isReservedKey = (key: string) => reserved.includes(key);

/** Subscribe a component to reservation changes; returns a version number. */
export const useReservationStore = () => useSyncExternalStore(subscribe, () => version, () => 0);

export function liveLotStatus(lot: Lot): LotStatus {
  if (lot.status === "Available" && (reserved.includes(lot.id) || (lot.propertyId && reserved.includes(lot.propertyId)))) return "Reserved";
  return lot.status;
}

export function livePropertyStatus(p: Property): Property["status"] {
  const lotId = lotIdForProperty(p.id);
  if (p.status === "Available" && (reserved.includes(p.id) || (lotId && reserved.includes(lotId)))) return "Reserved";
  return p.status;
}

export const availableLotCount = (sub: Subdivision) => sub.lots.filter((l) => liveLotStatus(l) === "Available").length;

/** Convert a lot into the Property shape used by the reservation flow. */
export function lotToProperty(lot: Lot): Property {
  const status = liveLotStatus(lot);
  const linked = lot.propertyId ? PROPERTIES.find((p) => p.id === lot.propertyId) : undefined;
  if (linked) return { ...linked, status, lotId: lot.id };
  const sub = subdivisionById(lot.subdivisionId) ?? SUBDIVISIONS[0];
  const model = modelById(lot.modelId);
  const folder = `/assets/models/model-${model.id.toLowerCase()}`;
  const image = `${folder}/exterior-front.jpg`;
  return {
    id: `lot:${lot.id}`,
    code: `ECE-${sub.code}-B${lot.block}L${lot.lot}`,
    name: `${sub.name} — Block ${lot.block} Lot ${lot.lot}`,
    type: "House and Lot",
    project: sub.project,
    price: lot.price,
    pricePerSqm: lot.pricePerSqm,
    area: lot.floorArea,
    lotArea: lot.area,
    bedrooms: lot.bedrooms,
    bathrooms: lot.bathrooms,
    status,
    image,
    birdsEyeImage: `${folder}/aerial.jpg`,
    description: `${model.name} (${model.style}) on a ${lot.area} sqm lot in ${sub.name}. ${model.blurb}`,
    features: [`${model.style} house`, `${lot.area} sqm lot`, "Concrete roads and sidewalks", "Street lighting", "Perimeter wall and gated entrance"],
    address: `Block ${lot.block} Lot ${lot.lot}, ${sub.name}, ${sub.city}`,
    block: `Block ${lot.block}`,
    lotNumber: `Lot ${lot.lot}`,
    houseModel: model.name,
    floors: model.storeys,
    parkingSlots: model.parking,
    turnoverDate: "Q4 2026",
    titleType: "TCT",
    gallery: [image, `${folder}/aerial.jpg`, `${folder}/living-room.jpg`],
    blueprint: { storeys: model.storeys, groundFloorRooms: model.floors[0].rooms.map((r) => r.name), secondFloorRooms: model.floors[1]?.rooms.map((r) => r.name) ?? [] },
    locationCity: sub.city,
    agent: sub.agent,
    lotId: lot.id,
  };
}

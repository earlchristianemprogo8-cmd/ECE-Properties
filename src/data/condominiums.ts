import { Property, PROPERTIES } from "./mockData";
import { isReservedKey, livePropertyStatus } from "./subdivisions";

export type CondoStatus = "Available" | "Reserved" | "Sold";

export interface CondoUnit {
  id: string;
  label: string;
  floor: number;
  unitType: "Studio" | "One Bedroom" | "Two Bedroom";
  area: number;
  bedrooms: number;
  bathrooms: number;
  price: number;
  status: CondoStatus;
  propertyId?: string;
}

export interface CondoFloor {
  number: number;
  label: string;
  units: CondoUnit[];
}

export interface CondoBuilding {
  id: string;
  name: string;
  tower: string;
  totalFloors: number;
  amenitiesFloor: number;
  address: string;
  floors: CondoFloor[];
}

const linkedUnits: Record<string, string> = {
  "8A": "p007",
  "12B": "p008",
};

const unitTypes: CondoUnit["unitType"][] = ["Studio", "One Bedroom", "One Bedroom", "Two Bedroom", "Studio", "Two Bedroom"];
const areas = [30, 45, 48, 72, 32, 82];
const letters = ["A", "B", "C", "D", "E", "F"];

function buildFloors(): CondoFloor[] {
  return Array.from({ length: 12 }, (_, index) => {
    const floor = index + 1;
    const units = letters.map((letter, unitIndex): CondoUnit => {
      const label = `${floor}${letter}`;
      const unitType = unitTypes[unitIndex];
      const area = areas[unitIndex] + (floor >= 10 && unitType === "Two Bedroom" ? 4 : 0);
      const propertyId = linkedUnits[label];
      const property = propertyId ? PROPERTIES.find((item) => item.id === propertyId) : undefined;
      const seed = (floor * 7 + unitIndex * 5) % 11;
      const baseStatus: CondoStatus = seed < 7 ? "Available" : seed < 9 ? "Reserved" : "Sold";
      return {
        id: `bbr-a-${label.toLowerCase()}`,
        label,
        floor,
        unitType: property ? (property.bedrooms >= 2 ? "Two Bedroom" : property.bedrooms === 1 ? "One Bedroom" : "Studio") : unitType,
        area: property?.area ?? area,
        bedrooms: property?.bedrooms ?? (unitType === "Studio" ? 0 : unitType === "One Bedroom" ? 1 : 2),
        bathrooms: property?.bathrooms ?? (unitType === "Two Bedroom" ? 2 : 1),
        price: property?.price ?? Math.round((area * (105_000 + floor * 1_750)) / 50_000) * 50_000,
        status: property ? livePropertyStatus(property) : baseStatus,
        propertyId,
      };
    });
    const suffix = floor % 10 === 1 && floor !== 11 ? "st" : floor % 10 === 2 && floor !== 12 ? "nd" : floor % 10 === 3 && floor !== 13 ? "rd" : "th";
    return { number: floor, label: floor === 1 ? "Lobby & Residences" : floor === 4 ? "Amenities & Residences" : `${floor}${suffix} Floor`, units };
  });
}

export const CONDO_BUILDINGS: CondoBuilding[] = [{
  id: "bbr-a",
  name: "ECE Bacolod Bay Residences",
  tower: "Tower A",
  totalFloors: 12,
  amenitiesFloor: 4,
  address: "Bacolod City, Negros Occidental",
  floors: buildFloors(),
}];

export const condoBuildingById = (id?: string) => CONDO_BUILDINGS.find((building) => building.id === id);

export function condoUnitForProperty(property: Property) {
  const building = condoBuildingById(property.condoBuildingId);
  return building?.floors.flatMap((floor) => floor.units).find((unit) => unit.propertyId === property.id);
}

/* ---------- Unit lookups and reservation helpers (shared with the reservation flow) ---------- */

export const condoUnitById = (id?: string | null) =>
  id ? CONDO_BUILDINGS.flatMap((building) => building.floors.flatMap((floor) => floor.units)).find((unit) => unit.id === id) : undefined;

export const condoUnitPropertyId = (unit: CondoUnit) => unit.propertyId ?? `unit:${unit.id}`;

/** Live status, including reservations made through the reservation flow. */
export function liveUnitStatus(unit: CondoUnit): CondoStatus {
  if (unit.propertyId) {
    const linked = PROPERTIES.find((item) => item.id === unit.propertyId);
    if (linked) return livePropertyStatus(linked);
  }
  if (unit.status === "Available" && (isReservedKey(unit.id) || isReservedKey(`unit:${unit.id}`))) return "Reserved";
  return unit.status;
}

/** Shape a condominium unit as a Property so the existing reservation flow can use it. */
export function condoUnitToProperty(unit: CondoUnit): Property {
  const linked = unit.propertyId ? PROPERTIES.find((item) => item.id === unit.propertyId) : undefined;
  if (linked) return { ...linked, status: liveUnitStatus(unit) };
  const building = CONDO_BUILDINGS.find((item) => item.floors.some((floor) => floor.units.some((u) => u.id === unit.id))) ?? CONDO_BUILDINGS[0];
  const template = PROPERTIES.find((item) => item.condoBuildingId === building.id);
  const photos = ["living-area", "bedroom", "kitchen", "balcony"].map((name) => `/assets/condominium/units/${name}.jpg`);
  const floorLabel = unit.floor === 1 ? "Ground Floor" : `${unit.floor}F`;
  return {
    id: condoUnitPropertyId(unit),
    code: `ECE-CR-${unit.label}`,
    name: `${building.name.replace("ECE ", "")} — Unit ${unit.label}`,
    type: "Condominium",
    project: building.name,
    price: unit.price,
    pricePerSqm: Math.round(unit.price / unit.area),
    area: unit.area,
    bedrooms: unit.bedrooms,
    bathrooms: unit.bathrooms,
    status: liveUnitStatus(unit),
    image: photos[0],
    description: `${unit.unitType} residence on the ${floorLabel} of ${building.name} ${building.tower}, with a private balcony and access to the pool, gym and concierge lobby.`,
    features: ["Private balcony", "Pool and fitness center", "24/7 security", "Backup power", "High-speed elevators"],
    address: `${floorLabel}, ${building.name}, ${building.address}`,
    block: building.tower,
    lotNumber: `Unit ${unit.label}`,
    houseModel: `${unit.unitType} Suite`,
    floors: building.totalFloors,
    parkingSlots: unit.unitType === "Studio" ? 0 : 1,
    turnoverDate: template?.turnoverDate ?? "Q2 2027",
    titleType: "CCT",
    gallery: photos,
    blueprint: { storeys: 1, groundFloorRooms: unit.unitType === "Studio" ? ["Living / Sleeping", "Kitchenette", "T&B", "Balcony"] : ["Living / Dining", "Kitchen", "Bedroom", "T&B", "Balcony"], secondFloorRooms: [] },
    locationCity: "Bacolod",
    latitude: template?.latitude,
    longitude: template?.longitude,
    condoBuildingId: building.id,
    condoFloor: unit.floor,
    condoUnit: unit.label,
    agent: template?.agent ?? { name: "Maria dela Rosa", phone: "+63 915 444 5555", email: "maria.d@eceproperties.ph" },
  };
}

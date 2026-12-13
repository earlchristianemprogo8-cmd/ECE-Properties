import { CondoUnit } from "./condominiums";
import { GalleryImage } from "./modelGallery";

/** Photo manifest for the condominium. Files live in /public/assets/condominium/. */
const BASE = "/assets/condominium";

export function unitPhotos(unit: CondoUnit): GalleryImage[] {
  const studio = unit.unitType === "Studio";
  return [
    { key: "living", label: studio ? "Living & Sleeping Area" : "Living Area", src: `${BASE}/units/living-area.jpg`, alt: `Unit ${unit.label} living area` },
    { key: "bedroom", label: studio ? "Sleeping Area" : "Bedroom", src: `${BASE}/units/bedroom.jpg`, alt: `Unit ${unit.label} bedroom` },
    { key: "kitchen", label: "Kitchen", src: `${BASE}/units/kitchen.jpg`, alt: `Unit ${unit.label} kitchen` },
    { key: "balcony", label: "Balcony", src: `${BASE}/units/balcony.jpg`, alt: `Unit ${unit.label} balcony with city view` },
    unitFloorPlan(unit),
  ];
}

export function unitFloorPlan(unit: CondoUnit): GalleryImage {
  const file = unit.unitType === "Studio" ? "studio" : unit.unitType === "One Bedroom" ? "one-bedroom" : "two-bedroom";
  return { key: "floor-plan", label: `${unit.unitType} Floor Plan`, src: `${BASE}/floor-plans/${file}.jpg`, alt: `${unit.unitType} unit floor plan` };
}

export interface FloorAmenity extends GalleryImage {
  description: string;
}

const AMENITIES: Record<string, FloorAmenity> = {
  lobby: { key: "lobby", label: "Grand Lobby", src: `${BASE}/amenities/lobby.jpg`, alt: "Condominium grand lobby", description: "Double-height lobby with 24/7 concierge and residents' lounge." },
  parking: { key: "parking", label: "Parking", src: `${BASE}/amenities/parking.jpg`, alt: "Condominium parking level", description: "Secure covered parking with direct elevator access." },
  pool: { key: "pool", label: "Swimming Pool", src: `${BASE}/amenities/pool.jpg`, alt: "Condominium amenity deck pool", description: "Lap pool and landscaped sun deck on the amenity level." },
  gym: { key: "gym", label: "Fitness Gym", src: `${BASE}/amenities/gym.jpg`, alt: "Condominium fitness gym", description: "Fully equipped gym with city views, open to all residents." },
  corridor: { key: "corridor", label: "Elevator Lobby & Hallway", src: `${BASE}/amenities/corridor.jpg`, alt: "Residential floor elevator lobby and hallway", description: "Air-conditioned hallway, two high-speed elevators, fire exits and garbage chute." },
};

export function floorAmenities(floor: number, amenitiesFloor = 4): FloorAmenity[] {
  if (floor === 1) return [AMENITIES.lobby, AMENITIES.parking];
  if (floor === amenitiesFloor) return [AMENITIES.pool, AMENITIES.gym, AMENITIES.corridor];
  if (floor <= 3) return [AMENITIES.parking, AMENITIES.corridor];
  return [AMENITIES.corridor];
}

export const floorName = (floor: number) => (floor === 1 ? "Ground" : `${floor}F`);

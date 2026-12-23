import { plants } from "./atlas";
import { SPECIES, type Species } from "./dedektif/species";

export type PlantSlide = { species: Species; same: boolean };
const genus = (name: string) => name.split(" ")[0]!;

/** Microscope photos for an atlas plant: the species itself, otherwise members of its genus under their own name. */
export function slidesFor(id: string): PlantSlide[] {
  const plant = plants.find(p => p.id === id);
  if (!plant) return [];
  const names = plant.scientificName.split(" / ");
  const same = SPECIES.filter(s => s.atlas === id || names.includes(s.sci));
  if (same.length) return same.map(species => ({ species, same: true }));
  return SPECIES.filter(s => names.some(n => genus(n) === genus(s.sci))).map(species => ({ species, same: false }));
}

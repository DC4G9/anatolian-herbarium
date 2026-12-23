import inventory from "./herbarium-data.json";
import media from "./herbarium-media.json";
import paths from "./province-paths.json";

export type Lang = "tr" | "en";
export type Plant = { id: string; regionId: string; regionName: string; turkishName: string; scientificName: string; status: string; icon: string; uses: string; description: string; habitat: string; activeCompounds?: string; provinceId?: string; provinceName?: string };
export type Photo = { src: string; page: string; credit: string; license: string };

export const plants: readonly Plant[] = inventory.plants;
export const plantById = new Map(plants.map(p => [p.id, p]));
export const regions: Record<string, { title: string; titleEn: string }> = inventory.regions;
export const regionIds = Object.keys(regions);
const english: Record<string, Record<string, string>> = inventory.english;
const galleries: Record<string, Photo[]> = inventory.photos;
const files: Record<string, string> = media;

export const provincePaths: Record<string, { name: string; d: string }> = paths;
/** Region of each province id. */
export const regionOf: Record<string, string> = Object.fromEntries(Object.entries(inventory.provinces).flatMap(([region, list]) => Object.keys(list).map(id => [id, region])));

export function regionName(lang: Lang, id: string) { return regions[id]?.[lang === "en" ? "titleEn" : "title"] ?? ""; }
export function plantText(p: Plant, lang: Lang, key: "name" | "description" | "habitat" | "uses" | "status") {
  return (lang === "en" ? english[p.id]?.[key] : undefined) ?? (key === "name" ? p.turkishName : p[key]);
}
/** First photo of a plant that is stored on this site. */
export function photoOf(id: string): { image: string; info: Photo } | undefined {
  const info = galleries[id]?.find(p => files[p.src]);
  return info ? { info, image: files[info.src]! } : undefined;
}
/** Marked as critical in the catalog. This is the club's own wording, not an official IUCN category. */
export const isCritical = (p: Plant) => p.status.toLocaleLowerCase("tr").includes("kritik");
export const criticalPlants = plants.filter(isCritical);

import inventory from "./herbarium-data.json";
import media from "./herbarium-media.json";

export const DAY_MS = 24 * 60 * 60 * 1000;
const TURKEY_OFFSET_MS = 3 * 60 * 60 * 1000;
const photoMap: Record<string, string> = media;
const galleries: Record<string, { src: string; page: string; credit: string; license: string }[]> = inventory.photos;

// Only feature records with a recovered photo, using the same inventory as the atlas.
export const dailyPlants = inventory.plants.flatMap(plant => {
  const photo = galleries[plant.id]?.find(item => photoMap[item.src]);
  const image = photo ? photoMap[photo.src] : undefined;
  return photo && image ? [{ plant, photo, image }] : [];
});

export function dailyIndex(timestamp: number, count: number): number {
  if (count <= 0) return -1;
  const day = Math.floor((timestamp + TURKEY_OFFSET_MS) / DAY_MS);
  return ((day % count) + count) % count;
}

export function getDailyPlant(timestamp: number) {
  return dailyPlants[dailyIndex(timestamp, dailyPlants.length)];
}

export function millisecondsUntilNextDay(timestamp: number): number {
  const localTime = timestamp + TURKEY_OFFSET_MS;
  return DAY_MS - ((localTime % DAY_MS) + DAY_MS) % DAY_MS;
}
import { criticalPlants, plantById, plants, regionIds } from "./atlas";

export const PASSPORT_KEY = "etnoherba-passport";
export type Stamp = { at: number; qr?: true };
export type Passport = { name: string; stamps: Record<string, Stamp> };
export const emptyPassport = (): Passport => ({ name: "", stamps: {} });

/** Reads a saved passport and drops anything damaged or no longer in the atlas. */
export function readPassport(raw: string | null): Passport {
  const clean = emptyPassport();
  try {
    const data = JSON.parse(raw ?? "") as Partial<Passport> | null;
    if (typeof data?.name === "string") clean.name = data.name.slice(0, 40);
    for (const [id, s] of Object.entries(data?.stamps ?? {}))
      if (plantById.has(id) && Number.isFinite(s?.at)) clean.stamps[id] = s.qr ? { at: s.at, qr: true } : { at: s.at };
  } catch { /* start again with an empty passport */ }
  return clean;
}
/** Returns the same passport when nothing changed. A QR scan upgrades an ordinary stamp. */
export function addStamp(p: Passport, id: string, now: number, qr: boolean): Passport {
  const old = p.stamps[id];
  if (!plantById.has(id) || (old && (old.qr || !qr))) return p;
  const at = old?.at ?? now;
  return { ...p, stamps: { ...p.stamps, [id]: qr ? { at, qr: true } : { at } } };
}

export type Tier = 0 | 1 | 2 | 3;
/** Region badge: a sprout from 3 plants, a flower from half, a tree for all of them. */
export function regionProgress(p: Passport, region: string) {
  const all = plants.filter(x => x.regionId === region), got = all.filter(x => p.stamps[x.id]).length;
  const tier: Tier = got === all.length ? 3 : got >= all.length / 2 ? 2 : got >= 3 ? 1 : 0;
  return { got, total: all.length, tier };
}
export const BADGES = ["first", "regions", "explorer", "field", "guardian", "complete"] as const;
export type Badge = (typeof BADGES)[number];
export function badges(p: Passport): Record<Badge, boolean> {
  const ids = Object.keys(p.stamps);
  return {
    first: ids.length > 0,
    regions: regionIds.every(r => ids.some(id => plantById.get(id)?.regionId === r)),
    explorer: ids.length >= 25,
    field: ids.some(id => p.stamps[id]?.qr),
    guardian: criticalPlants.filter(x => p.stamps[x.id]).length >= 5,
    complete: ids.length === plants.length,
  };
}

export function loadPassport(): Passport { try { return readPassport(localStorage.getItem(PASSPORT_KEY)); } catch { return emptyPassport(); } }
export function savePassport(p: Passport) { try { localStorage.setItem(PASSPORT_KEY, JSON.stringify(p)); } catch { /* private mode: stamps last until the page closes */ } }

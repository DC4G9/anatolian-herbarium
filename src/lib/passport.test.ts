import { describe, expect, it } from "vitest";
import { criticalPlants, plants, regionIds } from "./atlas";
import { addStamp, badges, emptyPassport, readPassport, regionProgress } from "./passport";

describe("plant passport", () => {
  it("stamps a plant once, and lets a QR scan upgrade it", () => {
    const one = addStamp(emptyPassport(), "mar-1", 5, false);
    expect(one.stamps["mar-1"]).toEqual({ at: 5 });
    expect(addStamp(one, "mar-1", 9, false)).toBe(one);
    const qr = addStamp(one, "mar-1", 9, true);
    expect(qr.stamps["mar-1"]).toEqual({ at: 5, qr: true });
    expect(addStamp(qr, "mar-1", 12, false)).toBe(qr);
    expect(addStamp(one, "nope", 9, false)).toBe(one);
  });
  it("grows region badges and unlocks the rest", () => {
    const region = regionIds[0]!, mine = plants.filter(p => p.regionId === region);
    let p = emptyPassport();
    const tiers = mine.map(x => { p = addStamp(p, x.id, 1, false); return regionProgress(p, region).tier; });
    expect(tiers[0]).toBe(0); expect(tiers[2]).toBe(1); expect(tiers.at(-1)).toBe(3);
    expect(badges(p)).toMatchObject({ first: true, regions: false, field: false, complete: false });
    for (const x of plants) p = addStamp(p, x.id, 1, x.id === "mar-1");
    expect(Object.values(badges(p)).every(Boolean)).toBe(true);
    expect(criticalPlants.length).toBeGreaterThan(5);
  });
  it("survives damaged saves", () => {
    for (const raw of [null, "", "{", "null", "4", '{"stamps":{"gone":{"at":1},"mar-1":null}}']) expect(readPassport(raw)).toEqual(emptyPassport());
  });
});

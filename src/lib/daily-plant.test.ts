import { describe, expect, it } from "vitest";
import { DAY_MS, dailyIndex, dailyPlants, getDailyPlant, millisecondsUntilNextDay } from "./daily-plant";

describe("Günün Bitkisi", () => {
  it("keeps the same plant throughout a Türkiye calendar day", () => {
    expect(dailyIndex(Date.parse("2026-11-28T21:00:00Z"), 131)).toBe(dailyIndex(Date.parse("2026-11-29T20:59:59Z"), 131));
  });
  it("shows a different plant after exactly 24 hours", () => {
    const now = Date.parse("2026-11-28T12:00:00Z");
    expect(DAY_MS).toBe(86_400_000);
    expect(getDailyPlant(now + 86_400_000)?.plant.id).not.toBe(getDailyPlant(now)?.plant.id);
  });
  it("changes at Türkiye midnight, including across month boundaries", () => {
    expect(dailyIndex(Date.parse("2026-11-30T21:00:00Z"), 131)).toBe((dailyIndex(Date.parse("2026-11-30T20:59:59Z"), 131) + 1) % 131);
    expect(millisecondsUntilNextDay(Date.parse("2026-11-30T20:59:59Z"))).toBe(1000);
    expect(millisecondsUntilNextDay(Date.parse("2026-11-30T21:00:00Z"))).toBe(86_400_000);
  });
  it("only selects records with a local photo and a description", () => {
    expect(dailyPlants.length).toBeGreaterThan(1);
    for (const item of dailyPlants) {
      expect(item.image.startsWith("/plant-photos/")).toBe(true);
      expect(item.plant.description.length).toBeGreaterThan(0);
    }
  });
});
import { describe, expect, it } from "vitest";
import { seeded } from "./engine";
import {
  CROSS,
  CROSS_MS,
  FACE_MS,
  HAPPY,
  STREAK_GAP_MS,
  faceAt,
  isCross,
  newMood,
  poke,
} from "./moon-mood";

describe("moon mood", () => {
  it("answers a click with a happy face and then calms down", () => {
    const m = poke(newMood(seeded(1)), 1000, seeded(2));
    expect(HAPPY as readonly string[]).toContain(faceAt(m, 1001));
    expect(faceAt(m, 1000 + FACE_MS)).toBe("calm");
  });

  it("gets cross after 20 to 30 clicks in a row, whatever the luck", () => {
    for (let s = 0; s < 200; s++) {
      const r = seeded(s);
      let m = newMood(r),
        now = 0,
        n = 0;
      while (!isCross(m, now) && n < 99) {
        now += 100;
        n++;
        m = poke(m, now, r);
      }
      expect(n).toBeGreaterThanOrEqual(20);
      expect(n).toBeLessThanOrEqual(30);
      expect(CROSS as readonly string[]).toContain(m.face);
    }
  });

  it("ignores clicks during the cooldown and forgives afterwards", () => {
    const r = seeded(7);
    let m = newMood(r),
      now = 0;
    while (!isCross(m, now)) m = poke(m, (now += 100), r);
    const start = now,
      cross = m;
    while (now < start + CROSS_MS - 200) m = poke(m, (now += 100), r);
    expect(m).toBe(cross);
    m = poke(m, start + CROSS_MS, r);
    expect(HAPPY as readonly string[]).toContain(m.face);
    expect(m.streak).toBe(1);
  });

  it("never gets cross with someone who clicks slowly", () => {
    const r = seeded(3);
    let m = newMood(r);
    for (let i = 1; i <= 100; i++) {
      m = poke(m, i * (STREAK_GAP_MS + 1), r);
      expect(isCross(m, i * (STREAK_GAP_MS + 1))).toBe(false);
    }
  });
});

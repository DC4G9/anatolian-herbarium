import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import inventory from "@/lib/herbarium-data.json";
import {
  dailyCase,
  drawNext,
  makeCase,
  matches,
  newSave,
  readSave,
  scoreCase,
  seeded,
  settle,
  turkeyDay,
  wasThere,
} from "./engine";
import { SPECIES, TRAITS } from "./species";

describe("species", () => {
  it("only uses files and atlas records that exist", () => {
    const ids = new Set(inventory.plants.map((p) => p.id));
    for (const s of SPECIES) {
      for (const f of [s.slide, s.evidence, s.photo?.src])
        if (f) expect(existsSync(`public${f}`), f).toBe(true);
      if (s.atlas) expect(ids.has(s.atlas), s.atlas).toBe(true);
      for (const t of [...s.name, ...s.fact]) expect(t.trim()).not.toBe("");
    }
    expect(new Set(SPECIES.map((s) => s.slide)).size).toBe(SPECIES.length);
  });
});

describe("cases", () => {
  it("are always fair, at every rank", () => {
    for (let seed = 0; seed < 1500; seed++) {
      const c = makeCase(seeded(seed), { rank: seed % 5 });
      const guilty = c.suspects[c.culprit]!;
      expect(guilty.species).toBe(c.species);
      expect(new Set(c.suspects.map((s) => s.species)).size).toBe(c.suspects.length);
      expect(matches(c.witness, guilty.look) && wasThere(c, guilty)).toBe(true);
      // Side clues must narrow the list but never replace the microscope.
      const left = c.suspects.filter((s) => matches(c.witness, s.look) && wasThere(c, s));
      expect(left.length).toBeGreaterThanOrEqual(2);
      expect(c.suspects.every((s) => matches(c.witness, s.look))).toBe(false);
      expect(new Set(Object.values(c.spots)).size).toBe(3);
      const target = SPECIES.find((s) => s.id === c.species)!;
      expect(c.options).toHaveLength(6);
      expect(c.options.filter((t) => target.traits.includes(t))).toHaveLength(2);
      expect(c.options.some((t) => target.also.includes(t))).toBe(false);
      expect(c.options.every((t) => t in TRAITS)).toBe(true);
    }
  });
  it("give everyone the same daily case, changing at midnight in Türkiye", () => {
    expect(dailyCase(20000)).toEqual(dailyCase(20000));
    expect(dailyCase(20000)).not.toEqual(dailyCase(20001));
    expect(turkeyDay(Date.UTC(2026, 0, 1, 20, 59))).toBe(turkeyDay(Date.UTC(2026, 0, 1, 0, 0)));
    expect(turkeyDay(Date.UTC(2026, 0, 1, 21, 0))).toBe(turkeyDay(Date.UTC(2026, 0, 2, 12, 0)));
  });
  it("show every plant once before repeating", () => {
    let save = newSave();
    const r = seeded(5),
      seen: string[] = [];
    for (let i = 0; i < SPECIES.length; i++) {
      const { c, bag } = drawNext(save, r);
      expect(c.scene).not.toBe(save.lastScene);
      seen.push(c.species);
      save = { ...save, bag, lastScene: c.scene };
    }
    expect(new Set(seen).size).toBe(SPECIES.length);
  });
});

describe("scoring", () => {
  it("rewards careful, quick work", () => {
    expect(scoreCase({ won: true, arrests: 1, clues: 3, observed: 2, seconds: 80 })).toMatchObject({
      total: 100,
      grade: "A+",
    });
    expect(scoreCase({ won: true, arrests: 2, clues: 1, observed: 0, seconds: 999 })).toMatchObject(
      { total: 25, grade: "C" },
    );
    expect(scoreCase({ won: false, arrests: 1, clues: 3, observed: 2, seconds: 10 })).toMatchObject(
      { total: 40, grade: "D" },
    );
  });
  it("settles gold, streaks and badges", () => {
    const c = makeCase(seeded(1));
    const win = { won: true, arrests: 1, clues: 3, observed: 2, seconds: 50 };
    const one = settle(newSave(), c, win, scoreCase(win), null);
    expect(one.gold).toBe(15);
    expect(one.badges).toEqual(["first", "perfect", "swift"]);
    const two = settle(one.save, c, win, scoreCase(win), 9);
    expect(two.bonus).toBe(5);
    expect(two.badges).toEqual(["daily"]);
    const lose = { ...win, won: false };
    const three = settle(newSave(), c, lose, scoreCase(lose), null);
    expect(three.save).toMatchObject({ gold: 0, streak: 0, losses: 1 });
    // A failed retry must not erase a better grade.
    expect(settle(one.save, c, lose, scoreCase(lose), null).save.herbarium[c.species]).toBe("A+");
  });
  it("survives damaged saves", () => {
    for (const raw of [null, "", "{", "null", "5", '{"items":null,"bag":["nope"],"gold":"x"}'])
      expect(readSave(raw)).toEqual(newSave());
  });
});

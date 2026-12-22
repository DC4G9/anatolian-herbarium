import { SPECIES, TRAITS, type Species, type Trait } from "./species";

export type Rand = () => number;
/** Small seeded generator: the same seed always builds the same case. */
export function seeded(seed: number): Rand {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const int = (r: Rand, n: number) => Math.floor(r() * n);
export function shuffled<T>(items: readonly T[], r: Rand): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = int(r, i + 1);
    [a[i], a[j]] = [a[j] as T, a[i] as T];
  }
  return a;
}

export const SCENES = ["greenhouse", "lab", "archive", "bazaar", "garden"] as const;
export const CRIME_COUNT = 6;
export const NAME_COUNT = 14;
export const ROLE_COUNT = 10;

export type Look = {
  skin: number; // 0-3
  style: number; // hair shape 0-5
  hair: number; // hair colour 0-4
  coat: number; // 0-4
  glasses: boolean;
  hat: boolean;
  beard: boolean;
  scarf: boolean;
  eyes: number;
};
export type Witness =
  { key: "coat" | "hair"; value: number } | { key: "glasses" | "hat" | "scarf"; value: boolean };
export type Suspect = { species: string; name: number; role: number; look: Look; left: number };
export type ClueId = "plant" | "witness" | "watch";
export type Case = {
  scene: number;
  crime: number;
  culprit: number;
  species: string;
  suspects: Suspect[];
  witness: Witness;
  /** Minutes after midnight when the watch stopped. */
  stopped: number;
  /** Which of the scene's hiding places each clue uses. */
  spots: Record<ClueId, number>;
  /** Six structures to choose from; exactly two are on the slide. */
  options: Trait[];
  /** How the evidence lies under the lens. */
  view: { x: number; y: number; angle: number; focus: number };
};

export const speciesById = (id: string): Species => {
  const s = SPECIES.find((x) => x.id === id);
  if (!s) throw new Error(`Unknown species ${id}`);
  return s;
};
export const matches = (w: Witness, look: Look) => look[w.key] === w.value;
/** Left the building only after the watch stopped. */
export const wasThere = (c: Case, s: Suspect) => s.left > c.stopped;

/** Entries of PEOPLE in copy.ts who may be drawn with a beard. */
const BEARDED = [1, 3, 5, 9, 11, 13];
function makeLook(r: Rand, name: number): Look {
  return {
    skin: int(r, 4),
    style: int(r, 6),
    hair: int(r, 5),
    coat: int(r, 5),
    glasses: r() < 0.45,
    hat: r() < 0.35,
    beard: r() < 0.5 && BEARDED.includes(name),
    scarf: r() < 0.4,
    eyes: int(r, 3),
  };
}
const lookKey = (l: Look) => [l.style, l.hair, l.coat, l.glasses, l.hat, l.beard].join();

/** Similar slides make harder line-ups, so rank decides how many share the culprit's kind. */
function pickDecoys(target: Species, count: number, hard: number, r: Rand): Species[] {
  const others = shuffled(
    SPECIES.filter((s) => s.id !== target.id),
    r,
  );
  const same = others.filter((s) => s.kind === target.kind).slice(0, hard);
  return [...same, ...others.filter((s) => !same.includes(s) && s.kind !== target.kind)].slice(
    0,
    count,
  );
}

export type CaseOptions = { species?: string; scene?: number | undefined; rank?: number };
export function makeCase(r: Rand, o: CaseOptions = {}): Case {
  const target = o.species ? speciesById(o.species) : (SPECIES[int(r, SPECIES.length)] as Species);
  const rank = o.rank ?? 1;
  const size = rank === 0 ? 4 : 5;
  const plants = shuffled([target, ...pickDecoys(target, size - 1, Math.min(rank + 1, 3), r)], r);
  const culprit = plants.indexOf(target);
  const stopped = 20 * 60 + 5 * (6 + int(r, 25));
  const names = shuffled([...Array(NAME_COUNT).keys()], r);
  const roles = shuffled([...Array(ROLE_COUNT).keys()], r);

  // Redraw people until the two side clues help without giving the answer away.
  for (let attempt = 0; attempt < 500; attempt++) {
    const suspects = plants.map((p, i): Suspect => ({
      species: p.id,
      name: names[i] as number,
      role: roles[i] as number,
      look: makeLook(r, names[i] as number),
      left:
        i === culprit || r() < 0.55
          ? stopped + 5 * (2 + int(r, 14))
          : stopped - 5 * (2 + int(r, 14)),
    }));
    if (new Set(suspects.map((s) => lookKey(s.look))).size < size) continue;
    const guilty = suspects[culprit] as Suspect;
    const late = suspects.filter((s) => s.left > stopped);
    if (late.length < 2 || late.length > size - 1) continue;
    const candidates: Witness[] = [
      { key: "coat", value: guilty.look.coat },
      { key: "glasses", value: guilty.look.glasses },
      { key: "hat", value: guilty.look.hat },
      { key: "scarf", value: guilty.look.scarf },
    ];
    if (!guilty.look.hat) candidates.push({ key: "hair", value: guilty.look.hair });
    const witness = shuffled(candidates, r).find((w) => {
      // Hair hidden under a hat would make the statement unclear.
      if (w.key === "hair" && suspects.some((s) => s.look.hat)) return false;
      const hit = suspects.filter((s) => matches(w, s.look));
      return hit.length < size && hit.filter((s) => s.left > stopped).length >= 2;
    });
    if (!witness) continue;
    const spots = shuffled([0, 1, 2, 3, 4, 5], r);
    const wrong = (Object.keys(TRAITS) as Trait[]).filter(
      (t) => !target.traits.includes(t) && !target.also.includes(t),
    );
    const angle = r() * 2 * Math.PI;
    return {
      scene: o.scene ?? int(r, SCENES.length),
      crime: int(r, CRIME_COUNT),
      culprit,
      species: target.id,
      suspects,
      witness,
      stopped,
      spots: { plant: spots[0] as number, witness: spots[1] as number, watch: spots[2] as number },
      options: shuffled([...target.traits, ...shuffled(wrong, r).slice(0, 4)], r),
      view: {
        x: Math.cos(angle) * 0.6,
        y: Math.sin(angle) * 0.6,
        angle: 40 + int(r, 280),
        focus: 15 + int(r, 71),
      },
    };
  }
  throw new Error("Could not build a fair case");
}

const DAY = 86_400_000;
/** Calendar day in Türkiye, so everyone gets the same daily case. */
export const turkeyDay = (now: number) => Math.floor((now + 3 * 3_600_000) / DAY);
export const dailyCase = (day: number) => makeCase(seeded(day * 7919 + 17), { rank: 2 });

export type Tally = {
  won: boolean;
  arrests: number;
  clues: number;
  observed: number;
  seconds: number;
};
export type Score = {
  arrest: number;
  clues: number;
  observation: number;
  speed: number;
  total: number;
  grade: Grade;
};
export type Grade = "A+" | "A" | "B" | "C" | "D";
export function scoreCase(t: Tally): Score {
  const arrest = t.won ? (t.arrests <= 1 ? 40 : 20) : 0;
  const clues = Math.min(3, t.clues) * 5;
  const observation = Math.round(Math.min(2, Math.max(0, t.observed)) * 12.5);
  // Full marks up to 90 seconds, then falling to zero at five minutes.
  const speed = t.won ? Math.round(20 * Math.min(1, Math.max(0, (300 - t.seconds) / 210))) : 0;
  const total = arrest + clues + observation + speed;
  const grade: Grade = !t.won
    ? "D"
    : total >= 95
      ? "A+"
      : total >= 82
        ? "A"
        : total >= 65
          ? "B"
          : "C";
  return { arrest, clues, observation, speed, total, grade };
}

export const RANK_STEPS = [0, 3, 8, 16, 30] as const;
export const rankOf = (wins: number) => RANK_STEPS.filter((s) => wins >= s).length - 1;

export const PRICES = { lens: 20, hat: 30, alibi: 15 } as const;
export type Item = keyof typeof PRICES;
export const BADGES = [
  "first",
  "perfect",
  "streak3",
  "streak5",
  "swift",
  "pollen",
  "traveller",
  "half",
  "full",
  "daily",
] as const;
export type Badge = (typeof BADGES)[number];

export type Save = {
  name: string;
  gold: number;
  cases: number;
  wins: number;
  losses: number;
  streak: number;
  best: number;
  items: Record<Item, number>;
  herbarium: Record<string, Grade>;
  scenes: number[];
  badges: Badge[];
  bag: string[];
  lastScene: number;
  daily: { day: number; total: number; grade: Grade } | null;
  sound: boolean;
};
export const newSave = (): Save => ({
  name: "",
  gold: 0,
  cases: 0,
  wins: 0,
  losses: 0,
  streak: 0,
  best: 0,
  items: { lens: 0, hat: 0, alibi: 0 },
  herbarium: {},
  scenes: [],
  badges: [],
  bag: [],
  lastScene: -1,
  daily: null,
  sound: true,
});
/** Merges stored progress over defaults, so an old or damaged save cannot break the game. */
export function readSave(raw: string | null): Save {
  const base = newSave();
  if (!raw) return base;
  try {
    const p = JSON.parse(raw) as Partial<Save> | null;
    if (!p || typeof p !== "object") return base;
    const num = (v: unknown, d: number) => (typeof v === "number" && Number.isFinite(v) ? v : d);
    const known = new Set(SPECIES.map((s) => s.id));
    return {
      ...base,
      name: typeof p.name === "string" ? p.name.slice(0, 20) : "",
      gold: num(p.gold, 0),
      cases: num(p.cases, 0),
      wins: num(p.wins, 0),
      losses: num(p.losses, 0),
      streak: num(p.streak, 0),
      best: num(p.best, 0),
      lastScene: num(p.lastScene, -1),
      items: {
        lens: num(p.items?.lens, 0),
        hat: num(p.items?.hat, 0),
        alibi: num(p.items?.alibi, 0),
      },
      herbarium: Object.fromEntries(
        Object.entries(p.herbarium ?? {}).filter(([id]) => known.has(id)),
      ),
      scenes: Array.isArray(p.scenes) ? p.scenes : [],
      badges: Array.isArray(p.badges) ? p.badges.filter((b) => BADGES.includes(b)) : [],
      bag: Array.isArray(p.bag) ? p.bag.filter((id) => known.has(id)) : [],
      daily: p.daily && typeof p.daily.day === "number" ? p.daily : null,
      sound: p.sound !== false,
    };
  } catch {
    return base;
  }
}

/** Draws every plant once before any repeats, and avoids the same scene twice in a row. */
export function drawNext(save: Save, r: Rand): { c: Case; bag: string[] } {
  const bag = save.bag.length
    ? [...save.bag]
    : shuffled(
        SPECIES.map((s) => s.id),
        r,
      );
  const species = bag.pop() as string;
  const scenes = SCENES.map((_, i) => i).filter((i) => i !== save.lastScene);
  return {
    c: makeCase(r, { species, scene: scenes[int(r, scenes.length)], rank: rankOf(save.wins) }),
    bag,
  };
}

const ORDER: Grade[] = ["D", "C", "B", "A", "A+"];
export const betterGrade = (a: Grade | undefined, b: Grade): Grade =>
  a && ORDER.indexOf(a) >= ORDER.indexOf(b) ? a : b;

export type Outcome = { save: Save; gold: number; bonus: number; badges: Badge[] };
export function settle(before: Save, c: Case, t: Tally, score: Score, day: number | null): Outcome {
  const s: Save = { ...before, items: { ...before.items }, herbarium: { ...before.herbarium } };
  const bonus = t.won ? Math.min(15, s.streak * 5) : 0;
  s.cases++;
  if (t.won) {
    s.wins++;
    s.streak++;
    s.best = Math.max(s.best, s.streak);
    s.gold += 10 + bonus + (score.grade === "A+" ? 5 : 0);
  } else {
    s.losses++;
    s.streak = 0;
    s.gold = Math.max(0, s.gold - 10);
  }
  s.herbarium[c.species] = betterGrade(s.herbarium[c.species], score.grade);
  s.scenes = [...new Set([...s.scenes, c.scene])];
  if (day !== null) s.daily = { day, total: score.total, grade: score.grade };
  const filed = Object.keys(s.herbarium);
  const earned: Record<Badge, boolean> = {
    first: s.wins >= 1,
    perfect: score.grade === "A+",
    streak3: s.streak >= 3,
    streak5: s.streak >= 5,
    swift: t.won && t.seconds <= 60,
    pollen: SPECIES.filter((p) => p.kind === "pollen").every((p) => filed.includes(p.id)),
    traveller: s.scenes.length === SCENES.length,
    half: filed.length >= Math.ceil(SPECIES.length / 2),
    full: filed.length === SPECIES.length,
    daily: day !== null && t.won,
  };
  const badges = BADGES.filter((b) => earned[b] && !s.badges.includes(b));
  s.badges = [...s.badges, ...badges];
  return { save: s, gold: s.gold - before.gold, bonus, badges };
}

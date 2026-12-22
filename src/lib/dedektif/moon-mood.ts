/** The moon in the night garden: friendly when greeted, cross when pestered. */
export const HAPPY = ["smile", "cat", "grin", "wink", "joy", "wow", "love"] as const;
export const CROSS = ["angry", "grumpy"] as const;
export type Face = (typeof HAPPY)[number] | (typeof CROSS)[number] | "calm";

/** A face stays at least this long, so fast clicking doesn't make it flicker. */
export const FACE_GAP_MS = 380;
/** A friendly face fades back to the plain moon after this long. */
export const FACE_MS = 2200;
/** Clicks further apart than this no longer count as "in a row". */
export const STREAK_GAP_MS = 1500;
/** Cooldown: a cross moon ignores every click until it has calmed down. */
export const CROSS_MS = 9000;
const PATIENCE = { min: 20, max: 30 };

export type Mood = {
  face: Face;
  /** When the face goes back to calm. */
  until: number;
  changed: number;
  streak: number;
  lastClick: number;
  /** Clicks in a row before the moon loses its temper; new after every outburst. */
  patience: number;
};

const patience = (rand: () => number) =>
  PATIENCE.min + Math.floor(rand() * (PATIENCE.max - PATIENCE.min + 1));

export function newMood(rand: () => number = Math.random): Mood {
  return {
    face: "calm",
    until: 0,
    changed: -Infinity,
    streak: 0,
    lastClick: -Infinity,
    patience: patience(rand),
  };
}

export const isCross = (m: Mood, now: number) =>
  (CROSS as readonly Face[]).includes(m.face) && now < m.until;

/** What the moon shows at this moment. */
export const faceAt = (m: Mood, now: number): Face => (now < m.until ? m.face : "calm");

export function poke(m: Mood, now: number, rand: () => number = Math.random): Mood {
  if (isCross(m, now)) return m;
  const streak = now - m.lastClick <= STREAK_GAP_MS ? m.streak + 1 : 1;
  const next = { ...m, streak, lastClick: now };
  if (streak >= m.patience)
    return {
      face: CROSS[Math.floor(rand() * CROSS.length)] ?? "angry",
      until: now + CROSS_MS,
      changed: now,
      streak: 0,
      lastClick: -Infinity,
      patience: patience(rand),
    };
  if (now - m.changed < FACE_GAP_MS) return next;
  // Never the same face twice, so every click visibly does something.
  const options = HAPPY.filter((f) => f !== m.face);
  return {
    ...next,
    face: options[Math.floor(rand() * options.length)] ?? "smile",
    until: now + FACE_MS,
    changed: now,
  };
}

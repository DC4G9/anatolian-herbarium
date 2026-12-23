/** Rules of the two-team class duel. Teams take turns; a miss gives the other team one chance to steal. */
export type Team = 0 | 1;
export type Phase = "turn" | "steal" | "reveal" | "end";
export type Duel = {
  total: number;
  i: number;
  phase: Phase;
  scores: readonly [number, number];
  jokers: readonly [number, number];
  hinted: boolean;
  /** Provinces already tried in this question. */
  wrong: readonly string[];
  /** Who won each finished question; null when nobody did. */
  winners: readonly (Team | null)[];
  gained: number;
};
export const JOKERS = 3;
export const newDuel = (perTeam: number): Duel => ({ total: perTeam * 2, i: 0, phase: "turn", scores: [0, 0], jokers: [JOKERS, JOKERS], hinted: false, wrong: [], winners: [], gained: 0 });
export function activeTeam(d: Duel): Team {
  const first = (d.i % 2) as Team;
  return d.phase === "steal" ? ((1 - first) as Team) : first;
}
export const worth = (d: Duel) => 100 / (d.phase === "steal" ? 2 : 1) / (d.hinted ? 2 : 1);
const bump = (pair: readonly [number, number], team: Team, by: number): [number, number] => (team === 0 ? [pair[0] + by, pair[1]] : [pair[0], pair[1] + by]);

/** `province` is null when time ran out. */
export function answer(d: Duel, province: string | null, right: string): Duel {
  if (d.phase !== "turn" && d.phase !== "steal") return d;
  if (province !== null && d.wrong.includes(province)) return d;
  if (province === right) {
    const team = activeTeam(d), gained = worth(d);
    return { ...d, phase: "reveal", scores: bump(d.scores, team, gained), winners: [...d.winners, team], gained };
  }
  const wrong = province === null ? d.wrong : [...d.wrong, province];
  return d.phase === "turn" ? { ...d, phase: "steal", wrong } : { ...d, phase: "reveal", wrong, winners: [...d.winners, null], gained: 0 };
}
/** Shows the region for half points. Each team has three jokers. */
export function playJoker(d: Duel): Duel {
  const team = activeTeam(d);
  if ((d.phase !== "turn" && d.phase !== "steal") || d.hinted || d.jokers[team] === 0) return d;
  return { ...d, hinted: true, jokers: bump(d.jokers, team, -1) };
}
export function nextQuestion(d: Duel): Duel {
  if (d.phase !== "reveal") return d;
  const i = d.i + 1;
  return { ...d, i, phase: i >= d.total ? "end" : "turn", hinted: false, wrong: [], gained: 0 };
}
export const leader = (d: Duel): Team | null => (d.scores[0] === d.scores[1] ? null : d.scores[0] > d.scores[1] ? 0 : 1);

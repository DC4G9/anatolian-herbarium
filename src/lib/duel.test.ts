import { describe, expect, it } from "vitest";
import { activeTeam, answer, leader, newDuel, nextQuestion, playJoker } from "./duel";

describe("class duel", () => {
  it("alternates teams and lets the other team steal once", () => {
    let d = newDuel(1);
    expect(activeTeam(d)).toBe(0);
    d = answer(d, "izmir", "bolu");
    expect([d.phase, activeTeam(d)]).toEqual(["steal", 1]);
    expect(answer(d, "izmir", "bolu")).toBe(d); // already tried
    d = answer(d, "bolu", "bolu");
    expect(d).toMatchObject({ phase: "reveal", scores: [0, 50], winners: [1] });
    d = nextQuestion(d);
    expect(activeTeam(d)).toBe(1);
    d = answer(answer(d, null, "bolu"), null, "bolu"); // both ran out of time
    expect(d).toMatchObject({ phase: "reveal", winners: [1, null] });
    d = nextQuestion(d);
    expect([d.phase, leader(d)]).toEqual(["end", 1]);
    expect(answer(d, "bolu", "bolu")).toBe(d);
  });
  it("halves the points for a joker and limits jokers", () => {
    let d = newDuel(8);
    for (let n = 0; n < 7; n++) d = nextQuestion(answer(playJoker(d), "bolu", "bolu"));
    expect(d.jokers).toEqual([0, 0]);
    expect(d.scores).toEqual([250, 150]);
    expect(leader({ ...d, scores: [5, 5] })).toBeNull();
  });
});

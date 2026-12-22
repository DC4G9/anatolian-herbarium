import { useState } from "react";
import { Sprite, useUi } from "./ui";

export type Klass = { teams: { name: string; scores: number[] }[]; rounds: number };
export const klassTotal = (s: number[]) => s.reduce((a, b) => a + b, 0);
/** The team with the fewest finished cases goes next; undefined when everyone is done. */
export const nextTeam = (k: Klass) => {
  const least = Math.min(...k.teams.map((x) => x.scores.length));
  return least >= k.rounds ? undefined : k.teams.findIndex((x) => x.scores.length === least);
};

export function ClassSetup({ onStart }: { onStart: (k: Klass) => void }) {
  const { t } = useUi(),
    [names, setNames] = useState(["", ""]),
    [rounds, setRounds] = useState(2);
  return (
    <form
      className="bd-panel paper bd-narrow"
      onSubmit={(e) => {
        e.preventDefault();
        onStart({
          teams: names.map((n, i) => ({ name: n.trim() || `${t("team")} ${i + 1}`, scores: [] })),
          rounds,
        });
      }}
    >
      <h2 tabIndex={-1}>{t("classroom")}</h2>
      <p>{t("classNote")}</p>
      <h3>{t("teams")}</h3>
      {names.map((n, i) => (
        <div className="bd-row" key={i}>
          <input
            className="bd-input"
            value={n}
            maxLength={18}
            aria-label={`${t("team")} ${i + 1}`}
            placeholder={`${t("team")} ${i + 1}`}
            onChange={(e) => setNames(names.map((x, j) => (j === i ? e.target.value : x)))}
          />
          {names.length > 2 && (
            <button
              type="button"
              className="bd-btn alt small"
              onClick={() => setNames(names.filter((_, j) => j !== i))}
            >
              {t("remove")}
            </button>
          )}
        </div>
      ))}
      {names.length < 6 && (
        <button type="button" className="bd-btn alt small" onClick={() => setNames([...names, ""])}>
          + {t("addTeam")}
        </button>
      )}
      <h3>{t("rounds")}</h3>
      <div className="bd-row" role="group" aria-label={t("rounds")}>
        {[1, 2, 3, 4].map((n) => (
          <button
            key={n}
            type="button"
            className="bd-chip"
            aria-pressed={rounds === n}
            onClick={() => setRounds(n)}
          >
            {n}
          </button>
        ))}
      </div>
      <button type="submit" className="bd-btn">
        {t("startClass")}
      </button>
    </form>
  );
}

export function ClassBoard({
  k,
  onTurn,
  onAgain,
}: {
  k: Klass;
  onTurn: () => void;
  onAgain: () => void;
}) {
  const { t } = useUi(),
    turn = nextTeam(k),
    over = turn === undefined;
  const order = [...k.teams].sort((a, b) => klassTotal(b.scores) - klassTotal(a.scores)),
    top = klassTotal(order[0]!.scores),
    tied = order.filter((x) => klassTotal(x.scores) === top);
  return (
    <section className="bd-panel paper bd-narrow bd-board">
      {over ? (
        <>
          <Sprite name="star" size={5} />
          <p className="kick">{t(tied.length > 1 ? "tie" : "winner")}</p>
          <h2 tabIndex={-1}>{tied.map((x) => x.name).join(" · ")}</h2>
        </>
      ) : (
        <>
          <Sprite name="hedgehog" size={4} />
          <p className="kick">{t("turn")}</p>
          <h2 tabIndex={-1}>{k.teams[turn]!.name}</h2>
          <button type="button" className="bd-btn" onClick={onTurn}>
            {t("ready")}
          </button>
        </>
      )}
      <h3>{t("board")}</h3>
      <ol>
        {order.map((x, n) => (
          <li key={n}>
            <span>{x.name}</span>
            <small>
              {x.scores.length}/{k.rounds}
            </small>
            <b>
              {klassTotal(x.scores)} {t("points")}
            </b>
          </li>
        ))}
      </ol>
      {over && (
        <button type="button" className="bd-btn" onClick={onAgain}>
          {t("again")}
        </button>
      )}
    </section>
  );
}

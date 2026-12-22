import { useState } from "react";
import { speciesById, type Case } from "@/lib/dedektif/engine";
import { clock, PEOPLE, ROLES } from "@/lib/dedektif/copy";
import { Face, useUi } from "./ui";

export function Lineup({
  c,
  out,
  cleared,
  onToggle,
  onArrest,
  onCompare,
}: {
  c: Case;
  out: number[];
  cleared: number[];
  onToggle: (n: number) => void;
  onArrest: (n: number) => void;
  onCompare: (n: number) => void;
}) {
  const { t, l } = useUi(),
    [asking, setAsking] = useState<number | null>(null);
  return (
    <div className="bd-lineup">
      {c.suspects.map((s, n) => {
        const innocent = cleared.includes(n),
          crossed = innocent || out.includes(n),
          who = PEOPLE[s.name] as string;
        return (
          <article
            key={s.species}
            className={`bd-suspect ${crossed ? "out" : ""}`}
            aria-label={who}
          >
            <div className="bd-mug">
              <Face look={s.look} />
              {innocent && <span className="bd-clear">{t("cleared")}</span>}
            </div>
            <h3>{who}</h3>
            <p>{l(ROLES[s.role]!)}</p>
            <p className="log">{t("left", { t: clock(s.left) })}</p>
            <button type="button" className="bd-mini" onClick={() => onCompare(n)}>
              <img src={speciesById(s.species).slide} alt="" loading="lazy" />
              <span>
                {t("sample")} {"ABCDE"[n]}
                <small>{t("compare")}</small>
              </span>
            </button>
            {!innocent &&
              (asking === n ? (
                <div className="bd-ask" role="group" aria-label={t("sure")}>
                  <b>{t("sure")}</b>
                  <button
                    type="button"
                    className="bd-btn danger small"
                    autoFocus
                    onClick={() => {
                      setAsking(null);
                      onArrest(n);
                    }}
                  >
                    {t("arrest")}
                  </button>
                  <button
                    type="button"
                    className="bd-btn alt small"
                    onClick={() => setAsking(null)}
                  >
                    {t("cancel")}
                  </button>
                </div>
              ) : (
                <div className="bd-ask">
                  <button
                    type="button"
                    className="bd-btn small"
                    disabled={crossed}
                    onClick={() => setAsking(n)}
                  >
                    {t("arrest")}
                  </button>
                  <button
                    type="button"
                    className="bd-btn alt small"
                    aria-pressed={crossed}
                    onClick={() => onToggle(n)}
                  >
                    {t(crossed ? "unrule" : "rule")}
                  </button>
                </div>
              ))}
          </article>
        );
      })}
    </div>
  );
}

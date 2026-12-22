import { Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BADGES,
  dailyCase,
  drawNext,
  makeCase,
  newSave,
  PRICES,
  RANK_STEPS,
  rankOf,
  readSave,
  SCENES,
  scoreCase,
  settle,
  speciesById,
  turkeyDay,
  type Case,
  type ClueId,
  type Item,
  type Save,
} from "@/lib/dedektif/engine";
import {
  BADGE_TEXT,
  clock,
  CRIMES,
  ITEMS,
  LANG_KEY,
  LANGS,
  RANKS,
  SAVE_KEY,
  SCENE_TEXT,
  witnessText,
  type Lang,
} from "@/lib/dedektif/copy";
import { SCENE_ART, SCENE_H, SCENE_W } from "@/lib/dedektif/pixel";
import { KIND_NAMES, SPECIES, TRAITS } from "@/lib/dedektif/species";
import { ClassBoard, ClassSetup, nextTeam, type Klass } from "./Classroom";
import { Lineup } from "./Lineup";
import { Microscope, type Desk } from "./Microscope";
import { PixelBackground } from "./PixelBackground";
import { CreditLink, Report, type Finished } from "./Report";
import { CLUES, Scene } from "./Scene";
import { Dialog, Guide, makeText, playTone, Sprite, UiContext, useUi, type Tone } from "./ui";

type Mode =
  | { kind: "career"; bag: string[] }
  | { kind: "daily"; day: number }
  | { kind: "class"; team: number };
type Play = {
  c: Case;
  mode: Mode;
  name: string;
  started: number | null;
  stage: 0 | 1 | 2;
  found: ClueId[];
  desk: Desk;
  out: number[];
  cleared: number[];
  arrests: number;
  lens: boolean;
};
type View = "home" | "case" | "report" | "shop" | "herbarium" | "class";
const ICONS = { lens: "lens", hat: "hat", alibi: "alibi" } as const;

export function Game() {
  const [lang, setLangState] = useState<Lang>("tr"),
    [save, setSave] = useState<Save>(newSave),
    [loaded, setLoaded] = useState(false);
  const [view, setView] = useState<View>("home"),
    [play, setPlay] = useState<Play | null>(null),
    [done, setDone] = useState<Finished | null>(null),
    [klass, setKlass] = useState<Klass | null>(null);
  const [today, setToday] = useState(-1);
  const main = useRef<HTMLElement>(null),
    first = useRef(true);
  const i = LANGS.indexOf(lang),
    sound = save.sound;
  const tone = useCallback(
    (x: Tone) => {
      if (sound) playTone(x);
    },
    [sound],
  );
  const ui = useMemo(() => ({ ...makeText(i), play: tone }), [i, tone]),
    { t, l } = ui;

  useEffect(() => {
    let raw: string | null = null,
      stored: string | null = null;
    try {
      raw = localStorage.getItem(SAVE_KEY);
      stored = localStorage.getItem(LANG_KEY);
    } catch {
      /* storage unavailable */
    }
    setSave(readSave(raw));
    setLoaded(true);
    if (LANGS.includes(stored as Lang)) setLangState(stored as Lang);
    const tick = () => setToday(turkeyDay(Date.now()));
    tick();
    const timer = setInterval(tick, 30_000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (loaded)
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(save));
      } catch {
        /* storage unavailable */
      }
  }, [save, loaded]);
  useEffect(() => {
    const root = document.documentElement,
      before = root.lang;
    return () => {
      root.lang = before;
    };
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = `${t("brand")} - Etnoherba`;
  }, [lang, t]);
  // Move reading position to the new screen's heading, except on first load.
  const stage = play?.stage;
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo({ top: 0 });
    main.current?.querySelector<HTMLElement>("[tabindex='-1']")?.focus({ preventScroll: true });
  }, [view, stage]);

  const setLang = (x: Lang) => {
    setLangState(x);
    try {
      localStorage.setItem(LANG_KEY, x);
    } catch {
      /* storage unavailable */
    }
  };
  const patch = (p: Partial<Play>) => setPlay((x) => (x ? { ...x, ...p } : x));
  const open = (c: Case, mode: Mode, name: string) => {
    tone("click");
    setPlay({
      c,
      mode,
      name,
      started: null,
      stage: 0,
      found: [],
      desk: { focus: c.view.focus > 50 ? 5 : 95, picks: [], observed: null, sample: 0 },
      out: [],
      cleared: [],
      arrests: 0,
      lens: false,
    });
    setDone(null);
    setView("case");
  };
  const name = save.name.trim() || t("detective");
  const career = () => {
    const { c, bag } = drawNext(save, Math.random);
    open(c, { kind: "career", bag }, name);
  };
  const daily = () => {
    const day = turkeyDay(Date.now());
    setToday(day);
    if (save.daily?.day !== day) open(dailyCase(day), { kind: "daily", day }, name);
  };
  const classTurn = () => {
    if (!klass) return;
    const team = nextTeam(klass);
    if (team !== undefined)
      open(makeCase(Math.random, { rank: 1 }), { kind: "class", team }, klass.teams[team]!.name);
  };

  const finish = (p: Play, won: boolean, arrests: number) => {
    const tally = {
        won,
        arrests,
        clues: p.found.length,
        observed: p.desk.observed ?? 0,
        seconds: p.started ? (Date.now() - p.started) / 1000 : 0,
      },
      score = scoreCase(tally);
    let outcome: Finished["outcome"] = null;
    if (p.mode.kind === "class") {
      const team = p.mode.team;
      setKlass(
        (k) =>
          k && {
            ...k,
            teams: k.teams.map((x, n) =>
              n === team ? { ...x, scores: [...x.scores, score.total] } : x,
            ),
          },
      );
    } else {
      outcome = settle(save, p.c, tally, score, p.mode.kind === "daily" ? p.mode.day : null);
      setSave(
        p.mode.kind === "career"
          ? { ...outcome.save, bag: p.mode.bag, lastScene: p.c.scene }
          : outcome.save,
      );
    }
    tone(won ? "win" : "lose");
    setDone({ c: p.c, score, won, name: p.name, outcome });
    setView("report");
  };
  const arrest = (n: number) => {
    if (!play) return;
    const arrests = play.arrests + 1;
    if (n === play.c.culprit) return finish(play, true, arrests);
    if (play.mode.kind === "career" && arrests === 1 && save.items.lens > 0) {
      tone("bad");
      setSave({ ...save, items: { ...save.items, lens: save.items.lens - 1 } });
      patch({ arrests, lens: true, cleared: [...play.cleared, n] });
      return;
    }
    finish(play, false, arrests);
  };
  const useAlibi = () => {
    if (!play || save.items.alibi < 1) return;
    const free = play.c.suspects
      .map((_, n) => n)
      .filter((n) => n !== play.c.culprit && !play.cleared.includes(n));
    if (free.length < 2) return;
    tone("good");
    setSave({ ...save, items: { ...save.items, alibi: save.items.alibi - 1 } });
    patch({ cleared: [...play.cleared, free[Math.floor(Math.random() * free.length)] as number] });
  };
  const useHat = () => {
    if (play?.mode.kind !== "career") return;
    setSave({
      ...save,
      items: { ...save.items, hat: save.items.hat - 1 },
      bag: play.mode.bag,
      lastScene: play.c.scene,
    });
    setPlay(null);
    setView("home");
  };
  const buy = (k: Item) => {
    if (save.gold < PRICES[k]) return;
    tone("good");
    setSave({
      ...save,
      gold: save.gold - PRICES[k],
      items: { ...save.items, [k]: save.items[k] + 1 },
    });
  };
  const busy = view === "case";
  const home = () => {
    setPlay(null);
    setView("home");
  };

  return (
    <UiContext value={ui}>
      <div className="bd-root" lang={lang}>
        <PixelBackground />
        <header className="bd-top">
          <Link to="/" className="bd-back">
            ← <span>{t("back")}</span>
          </Link>
          <button type="button" className="bd-brand" disabled={busy} onClick={home}>
            <Sprite name="lens" />
            {t("brand")}
          </button>
          <div className="bd-hud">
            {loaded && (
              <>
                <span title={t("streak")}>
                  <Sprite name="flame" />
                  <span className="sr-only">{t("streak")}</span> {save.streak}
                </span>
                <span title={t("gold")}>
                  <Sprite name="coin" />
                  <span className="sr-only">{t("gold")}</span> {save.gold}
                </span>
              </>
            )}
            <button
              type="button"
              className="bd-chip"
              aria-pressed={save.sound}
              onClick={() => setSave({ ...save, sound: !save.sound })}
            >
              ♪ <span className="sr-only">{t("sound")}</span> {t(save.sound ? "on" : "off")}
            </button>
            <div className="bd-lang" role="group" aria-label={t("language")}>
              {LANGS.map((x) => (
                <button
                  key={x}
                  type="button"
                  lang={x}
                  aria-pressed={lang === x}
                  onClick={() => setLang(x)}
                >
                  {x === "ja" ? "日本語" : x.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </header>
        <main ref={main} className="bd-main">
          {view === "home" && (
            <Home
              save={save}
              setSave={setSave}
              today={today}
              onCareer={career}
              onDaily={daily}
              go={setView}
            />
          )}
          {view === "case" && play && (
            <CaseView
              p={play}
              save={save}
              patch={patch}
              onArrest={arrest}
              onAlibi={useAlibi}
              onHat={useHat}
              onQuit={() => {
                if (play.mode.kind === "class") {
                  setPlay(null);
                  setView("class");
                } else home();
              }}
            />
          )}
          {view === "report" && done && (
            <Report f={done}>
              {done.outcome ? (
                <>
                  <button type="button" className="bd-btn" onClick={career}>
                    {t("next")}
                  </button>
                  <button type="button" className="bd-btn alt" onClick={home}>
                    {t("home")}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="bd-btn"
                  onClick={() => {
                    setPlay(null);
                    setView("class");
                  }}
                >
                  {t("board")}
                </button>
              )}
            </Report>
          )}
          {view === "shop" && (
            <section className="bd-panel bd-wide">
              <h2 tabIndex={-1}>{t("shop")}</h2>
              <p>{t("shopD")}</p>
              <div className="bd-shop">
                {(Object.keys(PRICES) as Item[]).map((k) => (
                  <article key={k} className="bd-panel paper">
                    <Sprite name={ICONS[k]} size={6} />
                    <h3>{l(ITEMS[k].name)}</h3>
                    <p>{l(ITEMS[k].text)}</p>
                    <p className="price">
                      <Sprite name="coin" /> {PRICES[k]}{" "}
                      <small>
                        {t("owned")}: {save.items[k]}
                      </small>
                    </p>
                    <button
                      type="button"
                      className="bd-btn"
                      disabled={save.gold < PRICES[k]}
                      onClick={() => buy(k)}
                    >
                      {t(save.gold < PRICES[k] ? "poor" : "buy")}
                    </button>
                  </article>
                ))}
              </div>
              <button type="button" className="bd-btn alt" onClick={home}>
                {t("home")}
              </button>
            </section>
          )}
          {view === "herbarium" && <Herbarium save={save} onHome={home} />}
          {view === "class" &&
            (klass ? (
              <ClassBoard k={klass} onTurn={classTurn} onAgain={() => setKlass(null)} />
            ) : (
              <ClassSetup onStart={setKlass} />
            ))}
          {view === "class" && (
            <p className="bd-center">
              <button
                type="button"
                className="bd-btn alt"
                onClick={() => {
                  setKlass(null);
                  home();
                }}
              >
                {t("home")}
              </button>
            </p>
          )}
        </main>
        <footer className="bd-foot">
          <p>{t("legal")}</p>
          {view === "home" && (
            <Extras onReset={() => setSave({ ...newSave(), sound: save.sound })} />
          )}
        </footer>
      </div>
    </UiContext>
  );
}

function Extras({ onReset }: { onReset: () => void }) {
  const { t, l } = useUi(),
    [show, setShow] = useState<"credits" | "reset" | null>(null),
    close = () => setShow(null);
  return (
    <div>
      <button type="button" className="bd-link" onClick={() => setShow("credits")}>
        {t("credits")}
      </button>
      <button type="button" className="bd-link" onClick={() => setShow("reset")}>
        {t("reset")}
      </button>
      {show === "credits" && (
        <Dialog title={t("credits")} onClose={close}>
          <p>{t("creditsD")}</p>
          <ul className="bd-credits">
            {SPECIES.filter((s) => s.credit || s.photo).map((s) => (
              <li key={s.id}>
                <b>{l(s.name)}</b> {s.credit && <CreditLink label={t("slide")} credit={s.credit} />}{" "}
                {s.evidenceCredit && <CreditLink label={t("evidence")} credit={s.evidenceCredit} />}{" "}
                {s.photo && <CreditLink label={t("plant")} credit={s.photo} />}
              </li>
            ))}
          </ul>
        </Dialog>
      )}
      {show === "reset" && (
        <Dialog title={t("reset")} onClose={close}>
          <p>{t("resetD")}</p>
          <button
            type="button"
            className="bd-btn danger"
            onClick={() => {
              onReset();
              close();
            }}
          >
            {t("yes")}
          </button>
        </Dialog>
      )}
    </div>
  );
}

function Home({
  save,
  setSave,
  today,
  onCareer,
  onDaily,
  go,
}: {
  save: Save;
  setSave: (s: Save) => void;
  today: number;
  onCareer: () => void;
  onDaily: () => void;
  go: (v: View) => void;
}) {
  const { t, l } = useUi(),
    rank = rankOf(save.wins),
    next = RANK_STEPS[rank + 1],
    from = RANK_STEPS[rank] as number,
    art = useRef<HTMLCanvasElement>(null);
  const doneToday = save.daily?.day === today ? save.daily : null,
    filed = Object.keys(save.herbarium).length,
    tried = save.wins + save.losses,
    pic = today < 0 ? 0 : today % SCENES.length;
  useEffect(() => {
    const g = art.current?.getContext("2d");
    if (g) SCENE_ART[pic]!.draw(g);
  }, [pic]);
  return (
    <>
      <section className="bd-hero">
        <div>
          <p className="kick">{t("bureau")}</p>
          <h1 tabIndex={-1}>{t("headline")}</h1>
          <p className="lead">{t("lead")}</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onCareer();
            }}
          >
            <label htmlFor="bd-name">{t("name")}</label>
            <div className="bd-row">
              <input
                id="bd-name"
                className="bd-input"
                maxLength={20}
                autoComplete="off"
                placeholder={t("namePh")}
                value={save.name}
                onChange={(e) => setSave({ ...save, name: e.target.value })}
              />
              <button type="submit" className="bd-btn big">
                {t("play")}
              </button>
            </div>
          </form>
        </div>
        <div className="bd-picture">
          <canvas
            ref={art}
            width={SCENE_W}
            height={SCENE_H}
            className="bd-px"
            role="img"
            aria-label={l(SCENE_TEXT[pic]!.name)}
          />
          <Sprite name="hedgehog" size={6} className="bd-hog" />
        </div>
      </section>
      <section className="bd-modes">
        <button
          type="button"
          className="bd-panel bd-mode gold"
          disabled={!!doneToday}
          onClick={onDaily}
        >
          <Sprite name="star" size={4} />
          <span>
            <b>{t("daily")}</b>
            <small>
              {doneToday
                ? `${t("dailyDone")}: ${doneToday.grade} (${doneToday.total}/100). ${t("tomorrow")}`
                : t("dailyNote")}
            </small>
          </span>
        </button>
        <button type="button" className="bd-panel bd-mode" onClick={() => go("herbarium")}>
          <Sprite name="leaf" size={4} />
          <span>
            <b>{t("herbarium")}</b>
            <small>
              {filed}/{SPECIES.length} {t("plants")}
            </small>
          </span>
        </button>
        <button type="button" className="bd-panel bd-mode" onClick={() => go("shop")}>
          <Sprite name="coin" size={4} />
          <span>
            <b>{t("shop")}</b>
            <small>
              {l(ITEMS.lens.name)}, {l(ITEMS.alibi.name)}, {l(ITEMS.hat.name)}
            </small>
          </span>
        </button>
        <button type="button" className="bd-panel bd-mode" onClick={() => go("class")}>
          <Sprite name="note" size={4} />
          <span>
            <b>{t("classroom")}</b>
            <small>{t("classNote")}</small>
          </span>
        </button>
      </section>
      <section className="bd-two">
        <div className="bd-panel paper">
          <h2>{t("how")}</h2>
          <ol className="bd-how">
            {(
              [
                ["leaf", "how1"],
                ["lens", "how2"],
                ["star", "how3"],
              ] as const
            ).map(([s, k]) => (
              <li key={k}>
                <Sprite name={s} size={3} />
                <div>
                  <h3>{t(k)}</h3>
                  <p>{t(`${k}d`)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="bd-panel paper">
          <h2>{t("file")}</h2>
          <p className="bd-rank">{l(RANKS[rank]!)}</p>
          {next !== undefined && (
            <>
              <div className="bd-bar">
                <i style={{ width: `${((save.wins - from) / (next - from)) * 100}%` }} />
              </div>
              <small>
                {t("nextRank")}: {l(RANKS[rank + 1]!)} ({save.wins}/{next})
              </small>
            </>
          )}
          <dl>
            {[
              [t("solved"), save.wins],
              [t("rate"), tried ? `${Math.round((save.wins / tried) * 100)}%` : "–"],
              [t("best"), save.best],
            ].map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <section className="bd-panel">
        <h2>
          {t("badges")}{" "}
          <small>
            {save.badges.length}/{BADGES.length}
          </small>
        </h2>
        <ul className="bd-badges">
          {BADGES.map((b) => {
            const has = save.badges.includes(b);
            return (
              <li key={b} className={has ? "has" : ""}>
                <Sprite name={has ? "star" : "lock"} size={3} />
                <span>
                  <b>{l(BADGE_TEXT[b].name)}</b>
                  <small>{l(BADGE_TEXT[b].text)}</small>
                </span>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}

function Herbarium({ save, onHome }: { save: Save; onHome: () => void }) {
  const { t, l } = useUi(),
    [open, setOpen] = useState<string | null>(null),
    s = open ? speciesById(open) : null,
    filed = Object.keys(save.herbarium).length;
  return (
    <section className="bd-panel bd-wide">
      <h2 tabIndex={-1}>
        {t("herbarium")}{" "}
        <small>
          {filed}/{SPECIES.length}
        </small>
      </h2>
      <p>{t("herbD")}</p>
      <div className="bd-herb">
        {SPECIES.map((x, n) => {
          const grade = save.herbarium[x.id];
          return grade ? (
            <button key={x.id} type="button" className="bd-sheet" onClick={() => setOpen(x.id)}>
              <img src={x.slide} alt="" loading="lazy" />
              <b>{l(x.name)}</b>
              <i>{x.sci}</i>
              <span>{grade}</span>
            </button>
          ) : (
            <div key={x.id} className="bd-sheet empty">
              <Sprite name="lock" size={4} />
              <b>№ {String(n + 1).padStart(2, "0")}</b>
              <i>{t("unknown")}</i>
            </div>
          );
        })}
      </div>
      <button type="button" className="bd-btn alt" onClick={onHome}>
        {t("home")}
      </button>
      {s && (
        <Dialog title={l(s.name)} onClose={() => setOpen(null)}>
          <div className="bd-round">
            <img src={s.slide} alt="" />
          </div>
          <p>
            <i>{s.sci}</i> · {l(KIND_NAMES[s.kind])}
          </p>
          <ul>
            {s.traits.map((x) => (
              <li key={x}>{l(TRAITS[x])}</li>
            ))}
          </ul>
          <p>{l(s.fact)}</p>
          <p className="bd-credit">
            <CreditLink label={t("slide")} credit={s.credit} />
          </p>
          {s.atlas && (
            <a className="bd-btn" href={`/#plant=${s.atlas}`}>
              {t("atlas")}
            </a>
          )}
        </Dialog>
      )}
    </section>
  );
}

function CaseView({
  p,
  save,
  patch,
  onArrest,
  onAlibi,
  onHat,
  onQuit,
}: {
  p: Play;
  save: Save;
  patch: (x: Partial<Play>) => void;
  onArrest: (n: number) => void;
  onAlibi: () => void;
  onHat: () => void;
  onQuit: () => void;
}) {
  const { t, l, i, play } = useUi(),
    { c, stage, found } = p,
    lit = p.started !== null,
    plant = found.includes("plant"),
    career = p.mode.kind === "career";
  const tabs = ["s1", "s2", "s3"] as const;
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (!p.started) return;
    const s = p.started,
      tick = () => setNow(Math.floor((Date.now() - s) / 1000));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [p.started]);
  const find = (id: ClueId) => {
    play("find");
    patch({ found: [...found, id] });
  };
  const info: Record<ClueId, string> = {
    plant: t("cPlantD"),
    witness: witnessText(c.witness, i),
    watch: t("cWatchD", { t: clock(c.stopped) }),
  };
  const names = { plant: "cPlant", witness: "cWitness", watch: "cWatch" } as const,
    icon = { plant: "leaf", witness: "note", watch: "watch" } as const;
  return (
    <>
      <div className="bd-casehead">
        <div>
          <p className="kick">
            {p.mode.kind === "daily"
              ? t("daily")
              : p.mode.kind === "class"
                ? p.name
                : `${t("case")} № ${String(save.cases + 1).padStart(3, "0")}`}{" "}
            · {l(SCENE_TEXT[c.scene]!.name)}
          </p>
          <h1 tabIndex={-1}>{l(CRIMES[c.crime]!.name)}</h1>
        </div>
        <div className="bd-row">
          <span className="bd-timer">{clock(now)}</span>
          {career && save.items.hat > 0 && (
            <button type="button" className="bd-btn alt small" onClick={onHat}>
              <Sprite name="hat" size={1.5} /> {t("useHat")} ({save.items.hat})
            </button>
          )}
          <button type="button" className="bd-btn alt small" onClick={onQuit}>
            {t("quit")}
          </button>
        </div>
      </div>
      <nav className="bd-steps" aria-label={t("case")}>
        {tabs.map((k, n) => (
          <button
            key={k}
            type="button"
            disabled={n > 0 && !plant}
            aria-current={stage === n ? "step" : undefined}
            onClick={() => {
              play("click");
              patch({ stage: n as Play["stage"] });
            }}
          >
            <b>{n + 1}</b> {t(k)}
          </button>
        ))}
      </nav>
      {stage === 0 && (
        <div className="bd-scenewrap">
          <Scene c={c} found={found} lit={lit} onFind={find} />
          {!lit && (
            <div className="bd-brief">
              <div className="bd-panel paper">
                <h2>{l(SCENE_TEXT[c.scene]!.name)}</h2>
                <p>{l(CRIMES[c.crime]!.text)}</p>
                <p>{l(SCENE_TEXT[c.scene]!.mood)}</p>
                <button
                  type="button"
                  className="bd-btn big"
                  onClick={() => {
                    play("good");
                    patch({ started: Date.now() });
                  }}
                >
                  {t("begin")}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
      {stage === 1 && (
        <Microscope
          c={c}
          desk={p.desk}
          out={[...p.out, ...p.cleared]}
          setDesk={(d) => patch({ desk: { ...p.desk, ...d } })}
        />
      )}
      {stage === 2 && (
        <>
          {p.lens && (
            <p className="bd-alert" role="alert">
              {t("lensUsed")}
            </p>
          )}
          <Lineup
            c={c}
            out={p.out}
            cleared={p.cleared}
            onArrest={onArrest}
            onToggle={(n) => {
              play("click");
              patch({ out: p.out.includes(n) ? p.out.filter((x) => x !== n) : [...p.out, n] });
            }}
            onCompare={(n) => patch({ stage: 1, desk: { ...p.desk, sample: n } })}
          />
        </>
      )}
      {lit && (
        <section className="bd-evidence" aria-label={t("clues")} aria-live="polite">
          {CLUES.map((id) => (
            <div key={id} className={`bd-panel paper bd-clue ${found.includes(id) ? "" : "empty"}`}>
              <Sprite name={found.includes(id) ? icon[id] : "lock"} size={3} />
              <div>
                <b>{t(names[id])}</b>
                <p>{found.includes(id) ? info[id] : t("notFound")}</p>
              </div>
            </div>
          ))}
        </section>
      )}
      {lit && (
        <div className="bd-casefoot">
          <Guide>{t(stage === 0 ? "sceneTip" : stage === 1 ? "scopeTip" : "lineTip")}</Guide>
          <div className="bd-row">
            {stage === 2 && career && save.items.alibi > 0 && (
              <button type="button" className="bd-btn alt" onClick={onAlibi}>
                <Sprite name="alibi" /> {t("useAlibi")} ({save.items.alibi})
              </button>
            )}
            {stage > 0 && found.length < 3 && (
              <button type="button" className="bd-btn alt" onClick={() => patch({ stage: 0 })}>
                {t("toScene")}
              </button>
            )}
            {stage === 0 && (
              <button
                type="button"
                className="bd-btn"
                disabled={!plant}
                onClick={() => patch({ stage: 1 })}
              >
                {t("toLab")} →
              </button>
            )}
            {stage === 1 && (
              <button type="button" className="bd-btn" onClick={() => patch({ stage: 2 })}>
                {t("toLine")} →
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}

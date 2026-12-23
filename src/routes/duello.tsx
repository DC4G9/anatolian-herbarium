import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageFrame, useLang } from "@/components/PageFrame";
import { ProvinceMap } from "@/components/ProvinceMap";
import { photoOf, plants, plantText, provincePaths, regionName, regionOf, type Plant } from "@/lib/atlas";
import { activeTeam, answer, leader, newDuel, nextQuestion, playJoker, worth, type Duel, type Team } from "@/lib/duel";
import { shuffle } from "@/lib/quiz";

export const Route = createFileRoute("/duello")({
  head: () => ({ meta: [
    { title: "Sınıf Düellosu - Etnoherba" },
    { name: "description", content: "İki takım, tek ekran: bitkilerin yetiştiği illeri haritada bulma yarışı. Akıllı tahta için." },
    { property: "og:title", content: "Sınıf Düellosu - Etnoherba" },
    { property: "og:description", content: "Sınıfı ikiye böl, sırayla bitkinin ilini bul." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: DuelPage,
});

const copy = {
  tr: { title: "Sınıf Düellosu", lead: "Sınıfı ikiye bölün. Takımlar sırayla bitkinin yetiştiği ili haritada bulur. Bilemeyen, sırayı yarı puana rakibine kaptırır.", team: "Takım", names: ["Kardelenler", "Çiğdemler"], rounds: "Takım başına soru", time: "Süre", off: "Süresiz", sec: "sn", start: "Düelloyu başlat", turn: "Sıra sizde", steal: "Çalma şansı", find: "Bu bitki hangi ilde yetişir?", joker: "Joker", jokerNote: "Bölgeyi gösterir, puanı yarıya indirir", region: "Bölge", points: "puan", next: "Sıradaki soru", finish: "Sonucu gör", nobody: "Kimse bilemedi", scored: "kazandı", right: "Doğru il", wins: "kazandı!", tie: "Berabere!", again: "Rövanş", setup: "Ayarları değiştir", full: "Tam ekran", q: "Soru", known: "soru bildi" },
  en: { title: "Class duel", lead: "Split the class in two. Teams take turns finding each plant’s province on the map. Miss it, and the other team can steal the question for half points.", team: "Team", names: ["Snowdrops", "Crocuses"], rounds: "Questions per team", time: "Time", off: "No limit", sec: "s", start: "Start the duel", turn: "Your turn", steal: "Chance to steal", find: "Which province does this plant grow in?", joker: "Joker", jokerNote: "Shows the region and halves the points", region: "Region", points: "points", next: "Next question", finish: "See the result", nobody: "Nobody got it", scored: "scored", right: "Correct province", wins: "win!", tie: "It’s a tie!", again: "Rematch", setup: "Change settings", full: "Full screen", q: "Question", known: "questions won" },
} as const;
const pool = plants.filter(p => p.provinceId && provincePaths[p.provinceId]);
const TEAMS: readonly Team[] = [0, 1];

function DuelPage() {
  const [lang, setLang] = useLang(), t = copy[lang];
  const [names, setNames] = useState<[string, string]>(["", ""]);
  const [rounds, setRounds] = useState(5), [limit, setLimit] = useState(30);
  const [duel, setDuel] = useState<Duel | null>(null);
  const [questions, setQuestions] = useState<Plant[]>([]);
  const [left, setLeft] = useState(0);
  const name = (team: Team) => names[team].trim() || t.names[team];
  const q = duel && duel.phase !== "end" ? questions[duel.i] : undefined;
  const open = duel?.phase === "turn" || duel?.phase === "steal";
  const active = duel && open ? activeTeam(duel) : null;

  useEffect(() => { document.title = `${t.title} - Etnoherba`; }, [t]);
  // A fresh clock for every turn, including a steal.
  useEffect(() => {
    if (!open || limit === 0) return;
    const end = Date.now() + limit * 1000; setLeft(limit);
    const timer = setInterval(() => {
      const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); setLeft(s);
      if (s === 0) { clearInterval(timer); setDuel(d => (d ? answer(d, null, questions[d.i]?.provinceId ?? "") : d)); }
    }, 250);
    return () => clearInterval(timer);
  }, [duel?.i, duel?.phase, limit, open, questions]);

  const start = () => { setQuestions(shuffle(pool).slice(0, rounds * 2)); setDuel(newDuel(rounds)); window.scrollTo({ top: 0 }); };
  const pick = (province: string) => { if (duel && q) setDuel(answer(duel, province, q.provinceId!)); };
  const owners: Record<string, Team> = {};
  duel?.winners.forEach((w, n) => { const p = questions[n]?.provinceId; if (w !== null && p) owners[p] = w; });
  const winner = duel?.phase === "end" ? leader(duel) : null, last = duel?.winners.at(-1);

  return (
    <PageFrame lang={lang} setLang={setLang} tools={<button type="button" className="mg-tool" onClick={() => { if (document.fullscreenElement) void document.exitFullscreen(); else void document.documentElement.requestFullscreen?.().catch(() => {}); }}>{t.full}</button>}>
      {!duel && (
        <section className="du-setup">
          <div className="mg-intro"><h1>{t.title}</h1><p className="mg-lead">{t.lead}</p></div>
          <form className="mg-panel" onSubmit={e => { e.preventDefault(); start(); }}>
            <div className="du-names">{TEAMS.map(k => <label key={k} className={`du-t${k}`}>{t.team} {k + 1}<input value={names[k]} maxLength={22} placeholder={t.names[k]} onChange={e => setNames(k === 0 ? [e.target.value, names[1]] : [names[0], e.target.value])} /></label>)}</div>
            <fieldset><legend>{t.rounds}</legend>{[3, 5, 8, 12].map(n => <button key={n} type="button" aria-pressed={rounds === n} onClick={() => setRounds(n)}>{n}</button>)}</fieldset>
            <fieldset><legend>{t.time}</legend>{[20, 30, 60, 0].map(n => <button key={n} type="button" aria-pressed={limit === n} onClick={() => setLimit(n)}>{n ? `${n} ${t.sec}` : t.off}</button>)}</fieldset>
            <button className="mg-go">{t.start}</button>
          </form>
        </section>
      )}

      {duel && (
        <section className="du-board">
          {TEAMS.map(k => (
            <div key={k} className={`du-team du-t${k}` + (active === k ? " is-on" : "") + (duel.phase === "end" && winner === k ? " is-winner" : "")}>
              <h2>{name(k)}</h2>
              <b className="tabular">{duel.scores[k]}</b>
              {duel.phase === "end" ? <p>{duel.winners.filter(w => w === k).length} {t.known}</p> : <>
                <p className="du-turn">{active === k ? (duel.phase === "steal" ? t.steal : t.turn) : "\u00a0"}</p>
                <button type="button" title={t.jokerNote} disabled={active !== k || duel.hinted || duel.jokers[k] === 0} onClick={() => setDuel(playJoker(duel))}>{t.joker} ×{duel.jokers[k]}</button>
              </>}
            </div>
          ))}
          <div className="mg-panel du-mid" aria-live="polite">
            {q ? <>
              <div className="mg-card" key={q.id}>
                {photoOf(q.id) ? <img src={photoOf(q.id)!.image} alt="" /> : <span className="mg-noimg" aria-hidden="true">❦</span>}
                <div>
                  <small>{t.q} {duel.i + 1}/{duel.total}{open ? ` · ${worth(duel)} ${t.points}` : ""}</small>
                  <h2>{plantText(q, lang, "name")}</h2><i lang="la">{q.scientificName}</i>
                  {open ? <p>{t.find}{duel.hinted && <b className="mg-note"> {t.region}: {regionName(lang, q.regionId)}</b>}</p>
                    : <p className="mg-note">{t.right}: {q.provinceName} · {last == null ? t.nobody : `${name(last)} +${duel.gained}`}</p>}
                </div>
                {open && limit > 0 && <span className={"du-clock tabular" + (left <= 5 ? " is-low" : "")} aria-hidden="true">{left}</span>}
              </div>
              {!open && <div className="du-reveal"><p>{plantText(q, lang, "description")}</p><button type="button" className="mg-go" autoFocus onClick={() => setDuel(nextQuestion(duel))}>{duel.i + 1 >= duel.total ? t.finish : t.next}</button></div>}
            </> : <div className="du-final">
              <h1>{winner === null ? t.tie : `${name(winner)} ${t.wins}`}</h1>
              <div className="mg-actions"><button type="button" className="mg-go" onClick={start}>{t.again}</button><button type="button" className="mg-plain" onClick={() => setDuel(null)}>{t.setup}</button></div>
            </div>}
          </div>
        </section>
      )}
      {duel && <ProvinceMap lang={lang} active={open} resetKey={duel.i} onPick={pick}
        classFor={id => [id in owners ? `du-own${owners[id]}` : "", open && duel.wrong.includes(id) ? "p-wrong" : "", duel.phase === "reveal" && q?.provinceId === id ? "p-reveal" : "", open && duel.hinted && q?.regionId !== regionOf[id] ? "is-out" : ""].join(" ")} />}
    </PageFrame>
  );
}

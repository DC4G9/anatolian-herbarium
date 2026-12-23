import { Link } from "@tanstack/react-router";
import { useState } from "react";
import type { Lang } from "@/lib/atlas";
import { KIND_NAMES, TRAITS } from "@/lib/dedektif/species";
import { slidesFor } from "@/lib/plant-slides";

/** Real microscope photo of the plant, or of a relative that is clearly named as one. */
export function MicroscopeCard({ id, lang }: { id: string; lang: Lang }) {
  const slides = slidesFor(id), [n, setN] = useState(0);
  const en = lang === "en", i = en ? 1 : 0, now = slides[n];
  if (!now) return null;
  const { species: s, same } = now;
  return (
    <section className="micro-card">
      <div className="micro-eye"><img src={s.slide} alt={`${s.name[i]}: ${KIND_NAMES[s.kind][i]}`} loading="lazy" /></div>
      <div className="micro-text">
        <h3>{en ? "Under the microscope" : "Mikroskop altında"}</h3>
        <p className="micro-name"><b>{s.name[i]}</b> <i lang="la">{s.sci}</i> · {KIND_NAMES[s.kind][i]}</p>
        {!same && <p className="micro-note">{en ? "We have no microscope photo of this exact species. This is a relative from the same genus." : "Bu türün mikroskop fotoğrafı elimizde yok. Bu, aynı cinsten bir akrabası."}</p>}
        <ul>{s.traits.map(t => <li key={t}>{TRAITS[t][i]}</li>)}</ul>
        {slides.length > 1 && <div className="micro-tabs">{slides.map((x, k) => <button key={x.species.id} type="button" aria-pressed={k === n} onClick={() => setN(k)}>{x.species.name[i]}</button>)}</div>}
        <Link to="/dedektif" className="micro-play">{en ? "Solve a case with these slides" : "Bu örneklerle bir dava çöz"} →</Link>
        {s.credit && <a className="micro-credit" href={s.credit.page} target="_blank" rel="noreferrer">© {s.credit.by} · {s.credit.license} · {en ? "cropped" : "kırpıldı"}</a>}
      </div>
    </section>
  );
}

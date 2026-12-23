import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type CSSProperties } from "react";
import { PageFrame, useLang } from "@/components/PageFrame";
import { photoOf, plants, plantText, regionIds, regionName, type Lang } from "@/lib/atlas";
import { BADGES, badges, emptyPassport, loadPassport, regionProgress, savePassport, type Badge, type Passport } from "@/lib/passport";

export const Route = createFileRoute("/pasaport")({
  head: () => ({ meta: [
    { title: "Bitki Pasaportu - Etnoherba" },
    { name: "description", content: "Etnoherba’da açtığın her bitki için damga topla, bölgeleri tamamla ve rozet kazan." },
    { property: "og:title", content: "Bitki Pasaportu - Etnoherba" },
    { property: "og:description", content: "Türkiye’nin bitkilerini keşfet, pasaportunu damgalat." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: PassportPage,
});

const BADGE_TEXT: Record<Badge, Record<Lang, [name: string, how: string]>> = {
  first: { tr: ["İlk Damga", "Bir bitki sayfası aç"], en: ["First stamp", "Open a plant page"] },
  regions: { tr: ["Yedi Bölge", "Her bölgeden bir bitki"], en: ["Seven regions", "One plant from every region"] },
  explorer: { tr: ["Kâşif", "25 farklı bitki"], en: ["Explorer", "25 different plants"] },
  field: { tr: ["Saha Araştırmacısı", "Bir bitkinin QR kodunu okut"], en: ["Field researcher", "Scan a plant’s QR code"] },
  guardian: { tr: ["Koruyucu", "Son Kalanlar’dan 5 bitki"], en: ["Guardian", "5 of the last ones"] },
  complete: { tr: ["Büyük Herbaryum", "Atlastaki bütün bitkiler"], en: ["Grand herbarium", "Every plant in the atlas"] },
};
const BADGE_MARK: Record<Badge, string> = { first: "1", regions: "7", explorer: "25", field: "QR", guardian: "♥", complete: "★" };
const TIERS: Record<Lang, readonly string[]> = { tr: ["Tohum", "Fide", "Çiçek", "Ağaç"], en: ["Seed", "Sprout", "Flower", "Tree"] };
/** Each stamp sits slightly crooked, always at the same angle. */
const tilt = (id: string) => ([...id].reduce((n, c) => n * 31 + c.charCodeAt(0), 7) % 23) - 11;

function PassportPage() {
  const [lang, setLang] = useLang(), en = lang === "en";
  const [pass, setPass] = useState<Passport>(emptyPassport);
  const [region, setRegion] = useState(regionIds[0]!);
  const [asking, setAsking] = useState(false);
  useEffect(() => setPass(loadPassport()), []);
  useEffect(() => { document.title = `${en ? "Plant passport" : "Bitki Pasaportu"} - Etnoherba`; }, [en]);
  const keep = (next: Passport) => { setPass(next); savePassport(next); };
  const total = Object.keys(pass.stamps).length, won = badges(pass), page = regionProgress(pass, region);
  const date = (at: number) => new Date(at).toLocaleDateString(en ? "en-GB" : "tr-TR", { day: "2-digit", month: "2-digit", year: "2-digit" });

  return (
    <PageFrame lang={lang} setLang={setLang}>
      <div className="pp-top">
        <section className="pp-cover">
          <p>ETNOHERBA</p>
          <h1>{en ? "Plant passport" : "Bitki Pasaportu"}</h1>
          <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54" /><circle cx="60" cy="60" r="47" /><path d="M60 98V34M60 84c-16 0-25-8-28-22 15 0 25 7 28 22Zm0-18c15-1 24-9 26-23-15 1-24 9-26 23Zm0-20c-10-3-15-10-14-20 9 2 14 9 14 20Zm0-6c8-3 12-9 12-18-8 2-12 9-12 18Z" /></svg>
          <label>{en ? "Name of holder" : "Pasaport sahibi"}<input value={pass.name} maxLength={40} placeholder={en ? "Write your name" : "Adını yaz"} onChange={e => keep({ ...pass, name: e.target.value })} /></label>
        </section>
        <section className="mg-panel pp-badges">
          <p className="pp-total"><b>{total}</b><span>/ {plants.length} {en ? "plants stamped" : "bitki damgalandı"}</span></p>
          <div className="pp-bar" role="progressbar" aria-valuemin={0} aria-valuemax={plants.length} aria-valuenow={total} aria-label={en ? "Progress" : "İlerleme"}><i style={{ width: `${(total / plants.length) * 100}%` }} /></div>
          <ul>{BADGES.map(b => (
            <li key={b} className={won[b] ? "is-won" : ""}><span className="pp-medal" aria-hidden="true">{BADGE_MARK[b]}</span><span><b>{BADGE_TEXT[b][lang][0]}</b><small>{won[b] ? (en ? "Earned" : "Kazanıldı") : BADGE_TEXT[b][lang][1]}</small></span></li>
          ))}</ul>
          <p className="pp-note">{total === 0 ? (en ? "Open any plant on the map or scan its QR code. Its stamp appears here by itself." : "Haritadan bir bitki aç ya da QR kodunu okut; damgası kendiliğinden buraya gelir.") : (en ? "Your passport is kept only on this device." : "Pasaportun yalnızca bu cihazda saklanır.")}</p>
        </section>
      </div>

      <section className="pp-book">
        <nav aria-label={en ? "Regions" : "Bölgeler"}>{regionIds.map(id => { const g = regionProgress(pass, id); return (
          <button key={id} type="button" className={`r-${id}`} aria-pressed={id === region} onClick={() => setRegion(id)}>{regionName(lang, id).replace(/ Bölgesi$| Region$/, "")}<small>{g.got}/{g.total}</small></button>
        ); })}</nav>
        <div className={`pp-page r-${region}`}>
          <header><h2>{regionName(lang, region)}</h2><p>{TIERS[lang][page.tier]}{page.tier < 3 && <small>{en ? "Next" : "Sıradaki"}: {TIERS[lang][page.tier + 1]} ({page.tier === 0 ? 3 : page.tier === 1 ? Math.ceil(page.total / 2) : page.total})</small>}</p></header>
          <ul className="pp-stamps">{plants.filter(p => p.regionId === region).map(p => {
            const s = pass.stamps[p.id], photo = photoOf(p.id);
            return <li key={p.id}><a href={`/#plant=${p.id}`} className={s ? (s.qr ? "is-in is-qr" : "is-in") : ""} style={{ "--tilt": `${tilt(p.id)}deg` } as CSSProperties}>
              <span className="pp-stamp">{s && photo ? <img src={photo.image} alt="" loading="lazy" /> : <span aria-hidden="true">{s ? "❦" : "?"}</span>}{s && <em>{date(s.at)}</em>}</span>
              <b>{plantText(p, lang, "name")}</b><small>{p.provinceName}{s?.qr ? " · QR" : ""}</small>
            </a></li>;
          })}</ul>
        </div>
      </section>
      {total > 0 && <p className="pp-reset">{asking
        ? <>{en ? "Delete every stamp?" : "Bütün damgalar silinsin mi?"} <button type="button" onClick={() => { keep(emptyPassport()); setAsking(false); }}>{en ? "Yes, delete" : "Evet, sil"}</button><button type="button" onClick={() => setAsking(false)}>{en ? "Keep them" : "Vazgeç"}</button></>
        : <button type="button" onClick={() => setAsking(true)}>{en ? "Start a new passport" : "Yeni pasaport başlat"}</button>}</p>}
    </PageFrame>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { PageFrame, useLang } from "@/components/PageFrame";
import { criticalPlants, photoOf, plantById, plantText, regionName, type Lang } from "@/lib/atlas";

export const Route = createFileRoute("/koruma")({
  head: () => ({ meta: [
    { title: "Son Kalanlar: tehlikedeki bitkiler - Etnoherba" },
    { name: "description", content: "Türkiye’de yok olma tehlikesindeki bitkiler, sayımlarda kaç tane kaldıkları ve onları korumak için yapabileceklerimiz." },
    { property: "og:title", content: "Son Kalanlar - Etnoherba" },
    { property: "og:description", content: "Bazı bitkilerden yalnızca birkaç düzine kaldı. Öykülerini tanı." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ProtectPage,
});

type Story = { id: string; dots: number; count: Record<Lang, string>; text: Record<Lang, string>; source: string; label: string };
// Every dot stands for one counted plant. Counts come from the linked source and describe the time of that survey.
const STORIES: readonly Story[] = [
  { id: "edi-1", dots: 12, count: { tr: "12", en: "12" }, source: "https://dergipark.org.tr/tr/pub/trkjnat/article/267880", label: "Dayan vd., Trakya Üniversitesi (2013)",
    text: { tr: "Araştırmacılar 2013’te Edirne çevresindeki eski ve olası yaşam alanlarını tek tek dolaştı. Bitkiyi yalnızca tarlalar arasında kalmış küçük Kozköy merasında bulabildiler. Mera haziran başına kadar otlatmaya kapalı olduğu için çiçek açabiliyordu.", en: "In 2013 researchers searched its old and likely homes around Edirne one by one. They found it only in the small Kozköy pasture, squeezed between fields. The pasture stays closed to grazing until early June, which gives the plant time to flower." } },
  { id: "kas-1", dots: 80, count: { tr: "yaklaşık 80", en: "about 80" }, source: "https://acikerisim.bartin.edu.tr/entities/publication/ec736f88-881b-4753-a8e0-d78afad48033", label: "Tunçkol vd., Phytotaxa (2025)",
    text: { tr: "Bilim dünyası onu 2025’te tanıdı ve daha ilk günden tehlikede olduğunu yazdı. Bilinen tek topluluğu, Horma Kanyonu’nun kireçtaşı kayalıklarında yaşıyor.", en: "Science met it in 2025 and listed it as endangered from the very first day. Its only known population lives on the limestone cliffs of Horma Canyon." } },
  { id: "ama-1", dots: 300, count: { tr: "300’den fazla", en: "over 300" }, source: "https://www.trthaber.com/haber/turkiye/kayip-bitki-130-yil-sonra-amasyada-bulundu-367398.html", label: "TRT Haber (2018)",
    text: { tr: "1889’da toplandıktan sonra uzun yıllar izine rastlanmadı. Yeniden bulunduğunda 111 bitki sayıldı, ertesi yıl sayı 300’ü geçti. Baraj suyu altında kalacak bitkiler sökülüp güvenli bir alana dikildi.", en: "After it was collected in 1889, it went unseen for many years. When it was found again, 111 plants were counted, and over 300 the year after. Plants in the path of a new reservoir were dug up and replanted in a safe place." } },
  { id: "bit-1", dots: 475, count: { tr: "450–500", en: "450–500" }, source: "https://www.haberturk.com/bitlis-te-kesfedilen-can-cicegi-turu-literature-kazandirildi-3889806", label: "Habertürk (2026)",
    text: { tr: "2026’da tanıtılan bu çan çiçeği, dünyada yalnızca Bitlis’teki Por Kalderası’nın mağara ağızlarında ve dik volkanik duvarlarında yetişiyor.", en: "Introduced in 2026, this bellflower grows only around the cave mouths and sheer volcanic walls of the Por Caldera in Bitlis." } },
];
const copy = {
  tr: { title: "Son Kalanlar", lead: "Bazı bitkilerden geriye bir sınıf dolusu bile kalmadı. Aşağıdaki her nokta, sayımda bulunan bir bitkiyi gösteriyor.", unit: "bitki sayıldı", source: "Kaynak", open: "Bitkinin sayfası", list: "Atlasta kritik olarak işaretlenen bitkiler", noPhoto: "Açık lisanslı fotoğrafı yok", helpTitle: "Sen ne yapabilirsin?", note: "“Kritik” işareti atlasın kendi değerlendirmesidir, resmî bir IUCN listesi değildir. Sayılar, kaynakta belirtilen sayımın yapıldığı döneme aittir.",
    help: [["Koparma, sökme.", "Nadir bir çiçeği yerinde bırak. Soğanını sökmek, o bitkiyi tamamen yok eder."], ["Fotoğrafını çek.", "Yerini ve tarihini not et. Nadir türün tam konumunu herkese açık paylaşma; toplayıcılar da görebilir."], ["Uzmana haber ver.", "Nadir bir bitki gördüğünü düşünüyorsan bir üniversitenin botanik bölümüne ya da Doğa Koruma ve Milli Parklar’a ulaş."], ["Patikada kal.", "Dar bir alanda yaşayan bir türün tamamı birkaç adımlık yerde olabilir."]] },
  en: { title: "The last ones", lead: "Some plants would not even fill a classroom. Each dot below is one plant found in a survey.", unit: "plants counted", source: "Source", open: "Plant page", list: "Plants marked critical in the atlas", noPhoto: "No openly licensed photo", helpTitle: "What can you do?", note: "“Critical” is the atlas’s own assessment, not an official IUCN listing. Counts describe the time of the survey named in the source.",
    help: [["Do not pick or dig.", "Leave a rare flower where it is. Digging up the bulb destroys the whole plant."], ["Take a photo.", "Note the place and date. Do not post the exact spot of a rare species publicly, because collectors can see it too."], ["Tell an expert.", "If you think you have seen a rare plant, contact a university botany department or the national parks authority."], ["Stay on the path.", "Everything that is left of a species may live within a few steps."]] },
} as const;

/** Dots packed in a sunflower spiral. */
const spiral = Array.from({ length: 475 }, (_, n) => { const r = 8.6 * Math.sqrt(n + 0.5), a = n * 2.39996; return [(200 + r * Math.cos(a)).toFixed(1), (200 + r * Math.sin(a)).toFixed(1)] as const; });

function ProtectPage() {
  const [lang, setLang] = useLang(), t = copy[lang];
  useEffect(() => { document.title = `${t.title} - Etnoherba`; }, [t]);
  return (
    <PageFrame lang={lang} setLang={setLang}>
      <div className="mg-intro pr-intro"><h1>{t.title}</h1><p className="mg-lead">{t.lead}</p></div>
      <div className="pr-stories">{STORIES.map(s => {
        const p = plantById.get(s.id)!;
        return <article key={s.id}>
          <svg viewBox="0 0 400 400" aria-hidden="true">{spiral.slice(0, s.dots).map(([x, y], n) => <circle key={n} cx={x} cy={y} r="5" />)}</svg>
          <div>
            <p className="pr-count"><b>{s.count[lang]}</b> {t.unit}</p>
            <h2>{plantText(p, lang, "name")}</h2><p className="pr-latin"><i lang="la">{p.scientificName}</i> · {p.provinceName}</p>
            <p>{s.text[lang]}</p>
            <p className="pr-links"><a href={`/#plant=${s.id}`}>{t.open} →</a><a href={s.source} target="_blank" rel="noreferrer">{t.source}: {s.label}</a></p>
          </div>
        </article>;
      })}</div>
      <section className="mg-panel pr-list">
        <h2>{t.list}</h2>
        <ul>{criticalPlants.map(p => { const photo = photoOf(p.id); return (
          <li key={p.id}><a href={`/#plant=${p.id}`}>{photo ? <img src={photo.image} alt="" loading="lazy" /> : <span className="mg-noimg">{t.noPhoto}</span>}<b>{plantText(p, lang, "name")}</b><small>{p.provinceName ?? regionName(lang, p.regionId)}</small></a></li>
        ); })}</ul>
        <p className="pp-note">{t.note}</p>
      </section>
      <section className="mg-panel pr-help"><h2>{t.helpTitle}</h2><ul>{t.help.map(([b, x]) => <li key={b}><b>{b}</b> {x}</li>)}</ul></section>
    </PageFrame>
  );
}

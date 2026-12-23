import { Link } from "@tanstack/react-router";
import { photoOf, type Lang } from "@/lib/atlas";

const CARDS = [
  { to: "/dedektif", image: "/mikroskop/s42.webp", tr: ["Bitki Dedektifi", "İpuçlarını bul, gerçek mikroskop fotoğraflarını karşılaştır, suçluyu yakala."], en: ["Botanical Detective", "Find the clues, compare real microscope photos and catch the culprit."] },
  { to: "/oyun", image: photoOf("usa-1")?.image, tr: ["Bitki Harita Oyunu", "Sorulan bitkinin yetiştiği ili haritada bul."], en: ["Plant map game", "Find the province where each plant grows."] },
  { to: "/duello", image: photoOf("mus-1")?.image, tr: ["Sınıf Düellosu", "İki takım, tek ekran. Akıllı tahta için."], en: ["Class duel", "Two teams, one screen. Made for the smartboard."] },
  { to: "/pasaport", image: photoOf("sin-1")?.image, tr: ["Bitki Pasaportu", "Açtığın her bitki için bir damga topla."], en: ["Plant passport", "Collect a stamp for every plant you open."] },
  { to: "/koruma", image: photoOf("igd-1")?.image, tr: ["Son Kalanlar", "Yok olma tehlikesindeki bitkilerin öyküleri."], en: ["The last ones", "Stories of plants close to disappearing."] },
] as const;

export function Explore({ lang }: { lang: Lang }) {
  return (
    <section className="explore" aria-label={lang === "en" ? "Play and explore" : "Oyna ve keşfet"}>
      {CARDS.map(c => (
        <Link key={c.to} to={c.to} className="explore-card">
          <img src={c.image} alt="" loading="lazy" />
          <span><b>{c[lang][0]}</b><small>{c[lang][1]}</small></span>
        </Link>
      ))}
    </section>
  );
}

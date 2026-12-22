import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, Leaf, Map } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HerbBackground, NatureCredits } from "@/components/HerbBackground";

export const Route = createFileRoute("/bilgi")({
  head: () => ({ meta: [
    { title: "Bilgi · Kadıköy Anadolu Lisesi Etnoherba Kulübü" },
    { name: "description", content: "Kadıköy Anadolu Lisesi Etnoherba Kulübü: Anadolu’nun bitki mirasını araştıran, doğa, bilim ve kültürü buluşturan öğrenci topluluğu." },
    { property: "og:title", content: "Bilgi · Kadıköy Anadolu Lisesi Etnoherba Kulübü" },
    { property: "og:description", content: "Etnoherba’nın hikâyesi, bitki araştırmaları ve Anadolu’nun doğal mirasını koruma amacı." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  staticData: { importedDocument: { html: { lang: "tr" } } },
  component: Information,
});

function Information() {
  const [lang, setLang] = useState<"tr" | "en">("tr");
  const en = lang === "en";
  useEffect(() => {
    try { if (localStorage.getItem("etnoherba-lang") === "en") setLang("en"); } catch { /* storage optional */ }
  }, []);
  const changeLanguage = (next: "tr" | "en") => {
    setLang(next);
    try { localStorage.setItem("etnoherba-lang", next); } catch { /* storage optional */ }
  };
  return <div className="information-page" lang={lang}>
    <HerbBackground />
    <header className="information-header">
      <div className="information-header-inner">
        <Link to="/" className="information-brand"><img src="/site-assets/3a55ba9f74d40691.jpg" alt="Etnoherba" width="48" height="48" /><strong>ETNOHERBA</strong></Link>
        <nav aria-label={en ? "Main navigation" : "Ana menü"}>
          <Button asChild variant="ghost" className="info-nav-link"><Link to="/"><Map />{en ? "Map" : "Harita"}</Link></Button>
          <Button asChild variant="ghost" className="info-nav-link"><Link to="/bilgi" aria-current="page"><BookOpen />{en ? "About" : "Bilgi"}</Link></Button>
          <div className={"language-switcher" + (en ? " is-en" : "")} role="group" aria-label={en ? "Language" : "Dil seçimi"}>
            <span className="language-switcher-thumb" aria-hidden="true" />
            <Button variant="ghost" aria-pressed={!en} onClick={() => changeLanguage("tr")}>TR</Button>
            <Button variant="ghost" aria-pressed={en} onClick={() => changeLanguage("en")}>EN</Button>
          </div>
        </nav>
      </div>
    </header>
    <main className="information-content">
      <Button asChild variant="ghost" className="info-back"><Link to="/"><ArrowLeft />{en ? "Back to the atlas" : "Atlasa dön"}</Link></Button>
      <section className="information-intro">
        <p className="info-eyebrow">{en ? "KADIKÖY ANADOLU LİSESİ · STUDENT CLUB" : "KADIKÖY ANADOLU LİSESİ · ÖĞRENCİ KULÜBÜ"}</p>
        <h1>Etnoherba</h1>
        <p className="information-lead">{en ? "Discovering Anatolia’s plant heritage, together." : "Anadolu’nun bitki mirasını birlikte keşfediyoruz."}</p>
        <div className="information-school"><img src="/kal-logo.webp" alt="Kadıköy Anadolu Lisesi logosu" width="375" height="211" /><span>Kadıköy Anadolu Lisesi</span></div>
        <p>{en ? "Etnoherba is a student club founded at Kadıköy Anadolu Lisesi. It brings together students curious about nature to explore Türkiye’s plants and the cultural knowledge surrounding them." : "Etnoherba, Kadıköy Anadolu Lisesi bünyesinde kurulmuş bir öğrenci kulübüdür. Doğaya merak duyan öğrencileri bir araya getirerek Türkiye’nin bitkilerini ve bu bitkilerin çevresinde şekillenen kültürel birikimi araştırır."}</p>
      </section>
      <section className="information-story">
        <h2><Leaf aria-hidden="true" />{en ? "From curiosity to research" : "Meraktan araştırmaya"}</h2>
        <p>{en ? "With guidance from their teachers, students research endemic, medicinal and aromatic plants across Türkiye’s seven geographical regions. Scientific sources, observations, herbarium work and workshops help them explore where plants grow, their characteristics and their traditional uses." : "Öğrenciler, öğretmenlerinin rehberliğinde Türkiye’nin yedi coğrafi bölgesindeki endemik, tıbbi ve aromatik bitkileri inceler. Bilimsel kaynak araştırmaları, gözlemler, herbaryum çalışmaları ve atölyelerle bitkilerin yetiştiği yerleri, özelliklerini ve geleneksel kullanım hikâyelerini keşfeder."}</p>
        <p>{en ? "Our aim is to bring nature, science and culture together: to make local plant knowledge accessible, strengthen young people’s research skills and encourage care for biodiversity. This digital atlas shares that curiosity and invites everyone to discover Anatolia’s plant heritage." : "Amacımız doğa, bilim ve kültür arasında bağ kurmak; yerel bitki bilgisini görünür kılmak, gençlerin araştırma becerilerini geliştirmek ve biyolojik çeşitliliğin korunmasına katkıda bulunmak. Bu dijital atlas, o merakı paylaşmak ve Anadolu’nun bitki mirasını herkesin keşfine açmak için var."}</p>
        <Button asChild className="herb-action"><Link to="/">{en ? "Explore the plant atlas" : "Bitki atlasını keşfet"}<ArrowRight /></Link></Button>
      </section>
      <p className="information-note">{en ? "Plant uses are shared for educational and cultural purposes, not as medical advice." : "Bitki kullanımları eğitim ve kültürel bilgi amacıyla paylaşılır; tıbbi tavsiye niteliği taşımaz."}</p>
      <NatureCredits lang={lang} />
    </main>
  </div>;
}
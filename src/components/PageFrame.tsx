import { Link } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { HerbBackground, NatureCredits } from "@/components/HerbBackground";
import type { Lang } from "@/lib/atlas";

const LANG_KEY = "etnoherba-lang";
/** Site language, remembered on this device. */
export function useLang(): [Lang, (next: Lang) => void] {
  const [lang, setLang] = useState<Lang>("tr");
  useEffect(() => { try { if (localStorage.getItem(LANG_KEY) === "en") setLang("en"); } catch { /* storage optional */ } }, []);
  return [lang, next => { setLang(next); try { localStorage.setItem(LANG_KEY, next); } catch { /* storage optional */ } }];
}
/** Photo background, back link and language switch shared by the smaller pages. */
export function PageFrame({ lang, setLang, tools, children }: { lang: Lang; setLang: (next: Lang) => void; tools?: ReactNode; children: ReactNode }) {
  const en = lang === "en";
  return (
    <div className="mg" lang={lang}>
      <HerbBackground />
      <main className="mg-main">
        <header className="mg-top">
          <Link to="/" className="mg-back"><span aria-hidden="true">←</span> {en ? "Back to the map" : "Haritaya dön"}</Link>
          <div className="mg-tools">
            {tools}
            <div className={"game-language-toggle" + (en ? " is-en" : "")} role="group" aria-label={en ? "Language" : "Dil seçimi"}>
              <span className="language-switcher-thumb" aria-hidden="true" />
              <button type="button" aria-pressed={!en} onClick={() => setLang("tr")}>TR</button>
              <button type="button" aria-pressed={en} onClick={() => setLang("en")}>EN</button>
            </div>
          </div>
        </header>
        {children}
        <footer className="mg-foot"><NatureCredits lang={lang} /></footer>
      </main>
    </div>
  );
}

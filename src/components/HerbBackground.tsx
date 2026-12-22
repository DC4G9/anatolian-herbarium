import { useEffect, useRef, useState } from "react";

/** Real photographs of Türkiye's forests, lakes and valleys (Wikimedia Commons, CC BY-SA 4.0). */
const SCENES = [
  {
    file: "kure",
    place: { tr: "Küre Dağları", en: "Küre Mountains" },
    by: "Ceyda Taşdelen Özkaya",
    page: "https://commons.wikimedia.org/wiki/File:Küre_Dağları_Milli_Parkı.jpg",
  },
  {
    file: "yedigoller",
    place: { tr: "Yedigöller", en: "Yedigöller" },
    by: "Perseusfs",
    page: "https://commons.wikimedia.org/wiki/File:Greened_lake.jpg",
  },
  {
    file: "ceymakcur",
    place: { tr: "Aşağı Ceymakçur, Kaçkarlar", en: "Aşağı Ceymakçur, Kaçkar Mountains" },
    by: "BSRF",
    page: "https://commons.wikimedia.org/wiki/File:Aşağı_Ceymakçur_03.jpg",
  },
  {
    file: "orman",
    place: { tr: "Yedigöller ormanı", en: "Yedigöller forest" },
    by: "Uweys90",
    page: "https://commons.wikimedia.org/wiki/File:Bolu_-_Yedigöller_provience.jpg",
  },
  {
    file: "gol",
    place: { tr: "Yedigöller, ilkbahar", en: "Yedigöller in spring" },
    by: "Bthngzky",
    page: "https://commons.wikimedia.org/wiki/File:A_lake_that_is_surrounded_by_green_trees_in_Yedigöller_National_Park.jpg",
  },
] as const;

const SCENE_MS = 16_000;

/**
 * Full-screen nature backdrop. Each photograph slides slowly sideways, cross-fades into the
 * next one and drifts with the scroll. With reduced motion only the first photo is shown, still.
 */
export function HerbBackground() {
  const stage = useRef<HTMLDivElement>(null);
  const [scene, setScene] = useState(0);
  // Photos are fetched one at a time: the current one and, once the page is idle, the next.
  const [loaded, setLoaded] = useState(1);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: ReturnType<typeof setInterval> | undefined;
    let warm: ReturnType<typeof setTimeout> | undefined;
    const start = () => {
      clearInterval(timer);
      clearTimeout(warm);
      if (reduce.matches) {
        setScene(0);
        return;
      }
      warm = setTimeout(() => setLoaded((n) => Math.max(n, 2)), 5000);
      timer = setInterval(() => {
        if (document.hidden) return;
        setScene((s) => {
          const next = (s + 1) % SCENES.length;
          setLoaded((n) => Math.max(n, Math.min(SCENES.length, next + 2)));
          return next;
        });
      }, SCENE_MS);
    };
    start();
    reduce.addEventListener("change", start);
    return () => {
      clearInterval(timer);
      clearTimeout(warm);
      reduce.removeEventListener("change", start);
    };
  }, []);

  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      if (reduce.matches) {
        node.style.removeProperty("transform");
        return;
      }
      frame = requestAnimationFrame(() => {
        // The stage is 12% taller than the screen, so it can travel without showing an edge.
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const progress = Math.max(0, Math.min(1, window.scrollY / max));
        node.style.transform = `translate3d(0, ${(-progress * 11).toFixed(2)}vh, 0)`;
      });
    };
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    reduce.addEventListener("change", update);
    update();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      reduce.removeEventListener("change", update);
    };
  }, []);

  return (
    <div className="nature-bg" aria-hidden="true">
      <div className="nature-stage" ref={stage}>
        {SCENES.slice(0, loaded).map((s, i) => (
          <picture
            key={s.file}
            className={
              "nature-scene" + (i === scene ? " is-on" : "") + (i % 2 ? " is-reverse" : "")
            }
          >
            <source media="(max-width: 760px)" srcSet={`/doga/${s.file}-m.webp`} />
            <img
              src={`/doga/${s.file}.webp`}
              alt=""
              decoding="async"
              fetchPriority={i === 0 ? "high" : "low"}
            />
          </picture>
        ))}
      </div>
      <div className="nature-mist" />
      <div className="nature-shade" />
    </div>
  );
}

/** Attribution required by the photographs' CC BY-SA licence. */
export function NatureCredits({ lang }: { lang: string }) {
  const en = lang === "en";
  return (
    <details className="nature-credits no-print">
      <summary>{en ? "Background photographs" : "Arka plan fotoğrafları"}</summary>
      <ul>
        {SCENES.map((s) => (
          <li key={s.file}>
            <a href={s.page} target="_blank" rel="noreferrer">
              {s.place[en ? "en" : "tr"]}
            </a>{" "}
            © {s.by}
          </li>
        ))}
        <li>
          <a
            href="https://creativecommons.org/licenses/by-sa/4.0/"
            target="_blank"
            rel="noreferrer"
          >
            CC BY-SA 4.0
          </a>
          {en ? " · resized and cropped" : " · yeniden boyutlandırıldı ve kırpıldı"}
        </li>
      </ul>
    </details>
  );
}

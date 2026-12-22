import { useState } from "react";
import type { Case, Outcome, Score } from "@/lib/dedektif/engine";
import { speciesById } from "@/lib/dedektif/engine";
import { drawFace, FACE } from "@/lib/dedektif/pixel";
import { KIND_NAMES, TRAITS, type Credit } from "@/lib/dedektif/species";
import { BADGE_TEXT, CRIMES, PEOPLE, SCENE_TEXT } from "@/lib/dedektif/copy";
import { Face, Sprite, useUi } from "./ui";

export type Finished = {
  c: Case;
  score: Score;
  won: boolean;
  name: string;
  outcome: Outcome | null;
};

const load = (src: string) =>
  new Promise<HTMLImageElement>((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = no;
    i.src = src;
  });
const HEAD = "'Jersey 15','DotGothic16',sans-serif",
  BODY = "Nunito,'Noto Sans JP','Hiragino Sans','Yu Gothic UI',sans-serif";

/** Wraps on spaces, or on any character for Japanese. Returns the next free line. */
function wrap(
  g: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  width: number,
  height: number,
  cjk: boolean,
) {
  let row = "";
  for (const part of cjk ? [...text] : text.split(/(?<= )/)) {
    const closing = cjk && "、。）」".includes(part);
    if (row && !closing && g.measureText(row + part).width > width) {
      g.fillText(row.trimEnd(), x, y);
      row = "";
      y += height;
    }
    row += part;
  }
  g.fillText(row, x, y);
  return y + height;
}
const creditLine = (c: Credit | undefined, club: string) => (c ? `${c.by}, ${c.license}` : club);

async function saveImage(f: Finished, ui: ReturnType<typeof useUi>) {
  const { t, l, i } = ui,
    p = speciesById(f.c.species),
    W = 900,
    H = 1230,
    ja = i === 2;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext("2d");
  if (!g) return;
  const [slide, photo] = await Promise.all([
    load(p.slide),
    p.photo ? load(p.photo.src) : null,
    document.fonts.load(`40px ${HEAD}`, l(p.name) + t("report")),
    document.fonts.load(`700 24px ${BODY}`),
  ]);
  const text = (
    s: string,
    x: number,
    y: number,
    font: string,
    color = "#2b2118",
    align: CanvasTextAlign = "left",
  ) => {
    g.font = font;
    g.fillStyle = color;
    g.textAlign = align;
    g.fillText(s, x, y);
    g.textAlign = "left";
  };
  g.fillStyle = "#0f2a2e";
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#1c1424";
  g.fillRect(30, 30, W - 60, H - 60);
  g.fillStyle = "#f3e7c6";
  g.fillRect(38, 38, W - 76, H - 76);
  g.fillStyle = "#255c46";
  g.fillRect(38, 38, W - 76, 96);
  text("ETNOHERBA", 66, 78, `28px ${HEAD}`, "#ffc65c");
  text(t("report"), 66, 112, `24px ${HEAD}`, "#fff8de");
  text(`${l(SCENE_TEXT[f.c.scene]!.name)}`, W - 66, 78, `700 20px ${BODY}`, "#fff8de", "right");
  text(l(CRIMES[f.c.crime]!.name), W - 66, 108, `20px ${BODY}`, "#cfe3cf", "right");
  // Slide
  g.save();
  g.beginPath();
  g.arc(230, 330, 160, 0, 7);
  g.clip();
  g.drawImage(slide, 70, 170, 320, 320);
  g.restore();
  g.lineWidth = 10;
  g.strokeStyle = "#1c1424";
  g.beginPath();
  g.arc(230, 330, 162, 0, 7);
  g.stroke();
  // Plant photo, or the culprit when there is none
  g.fillStyle = "#1c1424";
  g.fillRect(452, 172, 376, 306);
  g.fillStyle = "#fff8de";
  g.fillRect(458, 178, 364, 294);
  if (photo) {
    const k = Math.max(348 / photo.width, 278 / photo.height),
      sw = 348 / k,
      sh = 278 / k;
    g.drawImage(photo, (photo.width - sw) / 2, (photo.height - sh) / 2, sw, sh, 466, 186, 348, 278);
  } else {
    const face = document.createElement("canvas");
    face.width = face.height = FACE;
    const fg = face.getContext("2d");
    if (fg) drawFace(fg, f.c.suspects[f.c.culprit]!.look);
    g.imageSmoothingEnabled = false;
    g.fillStyle = "#16252b";
    g.fillRect(466, 186, 348, 278);
    g.drawImage(face, 501, 186, 278, 278);
    g.imageSmoothingEnabled = true;
  }
  text(l(p.name), 66, 560, `46px ${HEAD}`);
  text(`${p.sci}  ·  ${l(KIND_NAMES[p.kind])}`, 66, 596, `italic 22px ${BODY}`, "#6b5637");
  text(t("seen"), 66, 652, `26px ${HEAD}`, "#255c46");
  p.traits.forEach((x, n) => {
    g.fillStyle = "#255c46";
    g.fillRect(68, 674 + n * 36, 10, 10);
    text(l(TRAITS[x]), 92, 687 + n * 36, `700 21px ${BODY}`);
  });
  text(t("fact"), 66, 786, `26px ${HEAD}`, "#255c46");
  g.font = `21px ${BODY}`;
  g.fillStyle = "#2b2118";
  wrap(g, l(p.fact), 66, 820, 500, 30, ja);
  // Score and grade
  const rows = [
    [t("pArrest"), f.score.arrest, 40],
    [t("pClues"), f.score.clues, 15],
    [t("pObs"), f.score.observation, 25],
    [t("pSpeed"), f.score.speed, 20],
  ] as const;
  rows.forEach(([name, v, max], n) => {
    const y = 1000 + n * 34;
    text(name, 66, y, `700 20px ${BODY}`);
    g.fillStyle = "#d8c594";
    g.fillRect(280, y - 15, 220, 16);
    g.fillStyle = "#38894f";
    g.fillRect(280, y - 15, (220 * v) / max, 16);
    text(`${v}/${max}`, 516, y, `700 20px ${BODY}`);
  });
  g.save();
  g.translate(712, 790);
  g.rotate(-0.13);
  const col = f.won ? "#24734c" : "#a83240";
  g.strokeStyle = col;
  g.lineWidth = 8;
  g.strokeRect(-96, -110, 192, 196);
  text(f.score.grade, 0, 20, `118px ${HEAD}`, col, "center");
  text(t(f.won ? "won" : "lost"), 0, 62, `${ja ? 22 : 21}px ${HEAD}`, col, "center");
  g.restore();
  text(`${f.score.total}/100`, 712, 1040, `54px ${HEAD}`, "#2b2118", "center");
  text(f.name, 712, 1078, `700 24px ${BODY}`, "#6b5637", "center");
  text(
    `${t("slide")}: ${creditLine(p.credit, t("club"))} (${t("cropped")})${p.photo ? `  ·  ${t("plant")}: ${creditLine(p.photo, "")}` : ""}`,
    66,
    1170,
    `15px ${BODY}`,
    "#6b5637",
  );
  const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/png"));
  if (!blob) return;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `etnoherba-${p.id}.png`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

export function CreditLink({ label, credit }: { label: string; credit?: Credit | undefined }) {
  const { t } = useUi();
  return (
    <span>
      {label}:{" "}
      {credit ? (
        <a href={credit.page} target="_blank" rel="noreferrer">
          {credit.by}, {credit.license}
        </a>
      ) : (
        t("club")
      )}
    </span>
  );
}

export function Report({ f, children }: { f: Finished; children: React.ReactNode }) {
  const ui = useUi(),
    { t, l } = ui,
    p = speciesById(f.c.species),
    guilty = f.c.suspects[f.c.culprit]!,
    [busy, setBusy] = useState(false);
  const rows = [
    ["pArrest", f.score.arrest, 40],
    ["pClues", f.score.clues, 15],
    ["pObs", f.score.observation, 25],
    ["pSpeed", f.score.speed, 20],
  ] as const;
  return (
    <article className="bd-report" aria-labelledby="bd-report-name">
      <header>
        <div>
          <b>ETNOHERBA</b>
          <span>{t("report")}</span>
        </div>
        <div>
          <span>{l(SCENE_TEXT[f.c.scene]!.name)}</span>
          <span>{l(CRIMES[f.c.crime]!.name)}</span>
        </div>
      </header>
      <div className="bd-report-body">
        <div className="bd-report-pics">
          <div className="bd-round">
            <img src={p.slide} alt={`${t("slide")}: ${l(p.name)}`} />
          </div>
          {p.photo && (
            <figure className="bd-polaroid">
              <img src={p.photo.src} alt={l(p.name)} />
            </figure>
          )}
          <figure className="bd-polaroid face">
            <Face look={guilty.look} />
            <figcaption>{PEOPLE[guilty.name]}</figcaption>
          </figure>
        </div>
        <div className="bd-report-text">
          <div className={`bd-stamp ${f.won ? "" : "lost"}`}>
            <b>{f.score.grade}</b>
            <span>{t(f.won ? "won" : "lost")}</span>
          </div>
          <h2 id="bd-report-name" tabIndex={-1}>
            {l(p.name)}
          </h2>
          <p className="sci">
            <i>{p.sci}</i> · {l(KIND_NAMES[p.kind])}
          </p>
          <p>
            {f.won ? t("wonD", { n: f.name }) : t("lostD", { n: PEOPLE[guilty.name] as string })}
          </p>
          <h3>{t("seen")}</h3>
          <ul>
            {p.traits.map((x) => (
              <li key={x}>{l(TRAITS[x])}</li>
            ))}
          </ul>
          <h3>{t("fact")}</h3>
          <p>{l(p.fact)}</p>
        </div>
        <div className="bd-score">
          {rows.map(([k, v, max]) => (
            <div key={k}>
              <span>{t(k)}</span>
              <i>
                <u style={{ width: `${(v / max) * 100}%` }} />
              </i>
              <b>
                {v}/{max}
              </b>
            </div>
          ))}
          <div className="sum">
            <span>{t("total")}</span>
            <b>{f.score.total}/100</b>
          </div>
          {f.outcome && (
            <p className="bd-gold">
              <Sprite name="coin" /> {f.outcome.gold >= 0 ? "+" : ""}
              {f.outcome.gold}
              {f.outcome.bonus > 0 && <small> ({t("bonus")})</small>}
            </p>
          )}
        </div>
      </div>
      {!!f.outcome?.badges.length && (
        <div className="bd-newbadges">
          {f.outcome.badges.map((b) => (
            <span key={b}>
              <Sprite name="star" /> {t("newBadge")}: <b>{l(BADGE_TEXT[b].name)}</b>
            </span>
          ))}
        </div>
      )}
      <p className="bd-credit">
        <CreditLink label={t("slide")} credit={p.credit} />
        {p.photo && (
          <>
            {" "}
            · <CreditLink label={t("plant")} credit={p.photo} />
          </>
        )}
      </p>
      <div className="bd-actions">
        {children}
        <button
          type="button"
          className="bd-btn alt"
          disabled={busy}
          onClick={() => {
            setBusy(true);
            void saveImage(f, ui)
              .catch(() => {})
              .finally(() => setBusy(false));
          }}
        >
          ↓ {t("download")}
        </button>
        {p.atlas && (
          <a className="bd-btn alt" href={`/#plant=${p.atlas}`}>
            {t("atlas")}
          </a>
        )}
      </div>
    </article>
  );
}

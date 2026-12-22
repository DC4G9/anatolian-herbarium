import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import type { Case } from "@/lib/dedektif/engine";
import { speciesById } from "@/lib/dedektif/engine";
import { TRAITS, type Trait } from "@/lib/dedektif/species";
import { useUi } from "./ui";

type Pos = { x: number; y: number };
const clampPos = (p: Pos): Pos => {
  const d = Math.hypot(p.x, p.y);
  return d > 1 ? { x: p.x / d, y: p.y / d } : p;
};

/** Round eyepiece. `pos` runs from the centre (0) to the rim of the slide (1). */
export function Eyepiece({
  src,
  label,
  zoom,
  angle = 0,
  start = { x: 0, y: 0 },
  filter,
  children,
  onZoom,
}: {
  src: string;
  label: string;
  zoom: number;
  angle?: number;
  start?: Pos;
  filter?: string | undefined;
  children?: ReactNode;
  onZoom?: (step: number) => void;
}) {
  const [pos, setPos] = useState(start);
  const ref = useRef<HTMLDivElement>(null),
    grab = useRef<{ x: number; y: number; from: Pos } | null>(null),
    wheel = useRef(onZoom);
  wheel.current = onZoom;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const spin = (e: WheelEvent) => {
      if (!wheel.current) return;
      e.preventDefault();
      wheel.current(e.deltaY < 0 ? 0.25 : -0.25);
    };
    el.addEventListener("wheel", spin, { passive: false });
    return () => el.removeEventListener("wheel", spin);
  }, []);
  const reach = (zoom - 1) / 2; // furthest shift that keeps the view inside the slide, in eyepiece widths
  const down = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    grab.current = { x: e.clientX, y: e.clientY, from: pos };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const g = grab.current;
    if (!g || reach <= 0) return;
    const w = e.currentTarget.clientWidth;
    setPos(
      clampPos({
        x: g.from.x + (e.clientX - g.x) / w / reach,
        y: g.from.y + (e.clientY - g.y) / w / reach,
      }),
    );
  };
  const key = (e: KeyboardEvent) => {
    const step = (
      {
        ArrowLeft: [0.12, 0],
        ArrowRight: [-0.12, 0],
        ArrowUp: [0, 0.12],
        ArrowDown: [0, -0.12],
      } as Record<string, [number, number]>
    )[e.key];
    if (step) {
      e.preventDefault();
      setPos((p) => clampPos({ x: p.x + step[0], y: p.y + step[1] }));
    }
    if (onZoom && (e.key === "+" || e.key === "-")) onZoom(e.key === "+" ? 0.25 : -0.25);
  };
  return (
    <div
      ref={ref}
      className="bd-eye"
      role="group"
      aria-label={label}
      tabIndex={0}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={() => {
        grab.current = null;
      }}
      onPointerCancel={() => {
        grab.current = null;
      }}
      onKeyDown={key}
    >
      <img
        src={src}
        alt=""
        draggable={false}
        style={{
          transform: `translate(${pos.x * reach * 100}%, ${pos.y * reach * 100}%) scale(${zoom}) rotate(${angle}deg)`,
          filter,
        }}
      />
      <span className="bd-cross" />
      {children}
    </div>
  );
}

const Zoom = ({
  value,
  min,
  onChange,
  label,
}: {
  value: number;
  min: number;
  onChange: (n: number) => void;
  label: string;
}) => (
  <label className="bd-range">
    <span>{label}</span>
    <input
      type="range"
      min={min}
      max={min + 3}
      step={0.05}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
    />
  </label>
);
const within = (v: number, min: number) => Math.min(min + 3, Math.max(min, v));

export type Desk = { focus: number; picks: Trait[]; observed: number | null; sample: number };
export function Microscope({
  c,
  desk,
  out,
  setDesk,
}: {
  c: Case;
  desk: Desk;
  out: number[];
  setDesk: (d: Partial<Desk>) => void;
}) {
  const { t, l, play } = useUi();
  const plant = speciesById(c.species),
    [zoom, setZoom] = useState(1.9),
    [zoom2, setZoom2] = useState(1),
    [mono, setMono] = useState(false);
  const off = Math.abs(desk.focus - c.view.focus),
    sharp = off <= 3,
    done = desk.observed !== null;
  const sample = c.suspects[desk.sample]!,
    letter = (n: number) => "ABCDE"[n] as string;
  const [ready, setReady] = useState(done);
  useEffect(() => {
    if (sharp && !ready) {
      setReady(true);
      play("good");
    }
  }, [sharp, ready, play]);
  const toggle = (x: Trait) => {
    play("click");
    setDesk({
      picks: desk.picks.includes(x)
        ? desk.picks.filter((p) => p !== x)
        : [...desk.picks, x].slice(-2),
    });
  };
  const submit = () => {
    const n = desk.picks.filter((p) => plant.traits.includes(p)).length;
    play(n === 2 ? "good" : n ? "find" : "bad");
    setDesk({ observed: n });
  };
  return (
    <div className="bd-lab">
      <section className="bd-panel bd-tube">
        <h3>{t("evidence")}</h3>
        <Eyepiece
          src={plant.evidence ?? plant.slide}
          label={`${t("evidence")}. ${t("drag")}`}
          zoom={zoom}
          angle={c.view.angle}
          start={c.view}
          onZoom={(s) => setZoom((z) => within(z + s, 1.9))}
          filter={`grayscale(1) contrast(1.15) sepia(.45) hue-rotate(55deg) blur(${sharp ? 0 : (0.6 + off * 0.16).toFixed(2)}px)`}
        />
        <label className="bd-range focus">
          <span>{t("focus")}</span>
          <input
            type="range"
            min={0}
            max={100}
            value={desk.focus}
            onChange={(e) => setDesk({ focus: Number(e.target.value) })}
          />
        </label>
        <Zoom value={zoom} min={1.9} onChange={setZoom} label={t("zoom")} />
        <p className={`bd-lamp ${sharp ? "on" : ""}`} role="status">
          {t(sharp ? "sharp" : "blurry")}
        </p>
      </section>
      <section className="bd-panel bd-tube">
        <h3>
          {t("sample")} {letter(desk.sample)}
        </h3>
        <Eyepiece
          key={sample.species}
          src={speciesById(sample.species).slide}
          label={`${t("sample")} ${letter(desk.sample)}. ${t("drag")}`}
          zoom={zoom2}
          onZoom={(s) => setZoom2((z) => within(z + s, 1))}
          filter={mono ? "grayscale(1) contrast(1.15) sepia(.45) hue-rotate(55deg)" : undefined}
        />
        <div className="bd-tray" role="group" aria-label={t("sample")}>
          {c.suspects.map((s, n) => (
            <button
              key={s.species}
              type="button"
              aria-pressed={n === desk.sample}
              aria-label={`${t("sample")} ${letter(n)}`}
              className={out.includes(n) ? "out" : ""}
              onClick={() => {
                play("click");
                setDesk({ sample: n });
              }}
            >
              <img src={speciesById(s.species).slide} alt="" />
              <b>{letter(n)}</b>
            </button>
          ))}
        </div>
        <Zoom value={zoom2} min={1} onChange={setZoom2} label={t("zoom")} />
        <label className="bd-check">
          <input type="checkbox" checked={mono} onChange={(e) => setMono(e.target.checked)} />
          {t("mono")}
        </label>
      </section>
      <section className="bd-panel paper bd-notes">
        <h3>{t("notes")}</h3>
        <p>
          {done ? t("notesDone", { n: desk.observed ?? 0 }) : t(ready ? "notesD" : "notesLock")}
        </p>
        <div className="bd-options">
          {c.options.map((x) => (
            <button
              key={x}
              type="button"
              disabled={!ready || done}
              aria-pressed={desk.picks.includes(x)}
              className={
                done
                  ? plant.traits.includes(x)
                    ? "right"
                    : desk.picks.includes(x)
                      ? "wrong"
                      : ""
                  : ""
              }
              onClick={() => toggle(x)}
            >
              {done && (plant.traits.includes(x) ? "✓ " : desk.picks.includes(x) ? "✗ " : "")}
              {l(TRAITS[x])}
            </button>
          ))}
        </div>
        {!done && (
          <button
            type="button"
            className="bd-btn"
            disabled={!ready || desk.picks.length !== 2}
            onClick={submit}
          >
            {t("save")}
          </button>
        )}
      </section>
    </div>
  );
}

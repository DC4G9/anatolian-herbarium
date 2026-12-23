import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode, type Ref } from "react";
import { provincePaths, regionOf, type Lang } from "@/lib/atlas";

const MAP_W = 1566, MAP_H = 704;
const HOME = { k: 1, x: MAP_W / 2, y: MAP_H / 2 };
type View = typeof HOME;
const outline = Object.values(provincePaths).map(p => p.d).join("");
function clamp({ k, x, y }: View): View {
  const z = Math.max(1, Math.min(5, k)), w = MAP_W / z / 2, h = MAP_H / z / 2;
  return { k: z, x: Math.max(w, Math.min(MAP_W - w, x)), y: Math.max(h, Math.min(MAP_H - h, y)) };
}
const viewBox = ({ k, x, y }: View) => `${(x - MAP_W / k / 2).toFixed(1)} ${(y - MAP_H / k / 2).toFixed(1)} ${(MAP_W / k).toFixed(1)} ${(MAP_H / k).toFixed(1)}`;

type Props = {
  lang: Lang;
  /** Provinces can be chosen, and their names stay hidden. */
  active: boolean;
  onPick: (province: string, event: MouseEvent | null) => void;
  classFor: (province: string) => string;
  /** The map zooms back out whenever this changes. */
  resetKey: string | number;
  mapRef?: Ref<HTMLDivElement>;
  children?: ReactNode;
};
/** Clickable provinces of Türkiye with zoom buttons and dragging, which phones need for the small ones. */
export function ProvinceMap({ lang, active, onPick, classFor, resetKey, mapRef, children }: Props) {
  const en = lang === "en";
  const [view, setView] = useState<View>(HOME);
  const drag = useRef<{ id: number; px: number; py: number; x: number; y: number; moved: boolean } | null>(null);
  useEffect(() => setView(HOME), [resetKey]);
  const zoom = (by: number) => setView(v => clamp({ ...v, k: v.k * by }));
  const grab = (e: PointerEvent) => { drag.current = { id: e.pointerId, px: e.clientX, py: e.clientY, x: view.x, y: view.y, moved: false }; };
  const pull = (e: PointerEvent) => {
    const d = drag.current, box = e.currentTarget.getBoundingClientRect();
    if (!d || d.id !== e.pointerId || e.buttons === 0 || view.k === 1) return;
    const dx = e.clientX - d.px, dy = e.clientY - d.py;
    if (Math.hypot(dx, dy) > 6) d.moved = true;
    if (d.moved) { const s = MAP_W / view.k / box.width; setView(v => clamp({ ...v, x: d.x - dx * s, y: d.y - dy * s })); }
  };
  const key = (id: string) => (e: KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPick(id, null); } };
  return (
    <div className={"mg-map" + (active ? " is-playing" : "")} ref={mapRef}>
      <svg viewBox={viewBox(view)} role="group" aria-label={en ? "Map of the provinces of Türkiye" : "Türkiye illeri haritası"} onPointerDown={grab} onPointerMove={pull} style={{ touchAction: view.k > 1 ? "none" : "manipulation" }}>
        <defs>
          <filter id="g-glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur in="SourceAlpha" stdDeviation="4" result="b" /><feFlood floodColor="#0b3b2a" floodOpacity=".55" /><feComposite in2="b" operator="in" /><feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>
        {[24, 13, 5].map(width => <path key={width} className="map-sea" strokeWidth={width} d={outline} />)}
        {Object.entries(provincePaths).map(([id, p]) => (
          <path key={id} d={p.d} onClick={e => { if (!drag.current?.moved) onPick(id, e); }} onKeyDown={key(id)} tabIndex={active ? 0 : -1} role="button" aria-label={p.name} className={`mg-prov r-${regionOf[id]} ${classFor(id)}`}>
            {!active && <title>{p.name}</title>}
          </path>
        ))}
      </svg>
      <div className="mg-zoom">
        <button type="button" onClick={() => zoom(1.6)} aria-label={en ? "Zoom in" : "Yakınlaştır"} disabled={view.k >= 5}>+</button>
        <button type="button" onClick={() => zoom(1 / 1.6)} aria-label={en ? "Zoom out" : "Uzaklaştır"} disabled={view.k <= 1}>−</button>
        {view.k > 1 && <button type="button" className="mg-fit" onClick={() => setView(HOME)}>{en ? "Whole map" : "Haritanın tamamı"}</button>}
      </div>
      {children}
    </div>
  );
}

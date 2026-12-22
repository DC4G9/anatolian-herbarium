import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { Case, ClueId } from "@/lib/dedektif/engine";
import { box, drawDark, drawSprite, SCENE_ART, SCENE_H, SCENE_W } from "@/lib/dedektif/pixel";
import { useUi } from "./ui";

const ICON = { plant: "leaf", witness: "note", watch: "watch" } as const;
export const CLUES: ClueId[] = ["plant", "witness", "watch"];

export function Scene({
  c,
  found,
  lit,
  onFind,
}: {
  c: Case;
  found: ClueId[];
  lit: boolean;
  onFind: (id: ClueId) => void;
}) {
  const { t } = useUi();
  const art = SCENE_ART[c.scene]!;
  const base = useRef<HTMLCanvasElement>(null),
    dark = useRef<HTMLCanvasElement>(null);
  const lamp = useRef({ x: SCENE_W / 2, y: SCENE_H / 2, tx: SCENE_W / 2, ty: SCENE_H / 2 });
  const [glint, setGlint] = useState(0);
  const state = useRef({ found, glint: 0 });
  state.current.found = found;

  useEffect(() => {
    const g = base.current?.getContext("2d");
    if (!g) return;
    art.draw(g);
    for (const id of CLUES)
      if (!found.includes(id)) {
        const [x, y] = art.spots[c.spots[id]]!;
        box(g, "rgba(0,0,0,.35)", x - 5, y + 5, 11, 2);
        drawSprite(g, ICON[id], x - 6, y - 6);
      }
  }, [art, c, found]);

  useEffect(() => {
    const g = dark.current?.getContext("2d");
    if (!g) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      buffer = g.createImageData(SCENE_W, SCENE_H);
    let frame = 0,
      last = 0;
    const paint = (now: number) => {
      const p = lamp.current,
        k = still ? 1 : 0.35;
      p.x += (p.tx - p.x) * k;
      p.y += (p.ty - p.y) * k;
      if (!lit) {
        g.fillStyle = "rgba(8,16,34,.8)";
        g.clearRect(0, 0, SCENE_W, SCENE_H);
        g.fillRect(0, 0, SCENE_W, SCENE_H);
        return;
      }
      drawDark(
        g,
        art,
        p.x,
        p.y,
        still ? 0 : Math.sin(now / 130) * 1.2 + Math.sin(now / 47) * 0.8,
        buffer,
      );
      for (const id of CLUES) {
        if (state.current.found.includes(id)) continue;
        const [x, y] = art.spots[c.spots[id]]!,
          near = Math.hypot(x - p.x, y - p.y) < 30,
          hinted = now < state.current.glint;
        // A small star twinkles when the lantern is close, or after asking for a hint.
        if ((near || hinted) && Math.sin(now / 160 + x) > (still ? -2 : 0)) {
          box(g, "#fff8de", x + 5, y - 9, 1, 5);
          box(g, "#fff8de", x + 3, y - 7, 5, 1);
          if (hinted) {
            box(g, "#ffc65c", x + 5, y - 11, 1, 9);
            box(g, "#ffc65c", x + 1, y - 7, 9, 1);
          }
        }
      }
    };
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (now - last < 33) return;
      last = now;
      paint(now);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [art, c, lit]);

  const move = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    lamp.current.tx = ((e.clientX - r.left) / r.width) * SCENE_W;
    lamp.current.ty = ((e.clientY - r.top) / r.height) * SCENE_H;
  };
  const pct = (id: ClueId) => {
    const [x, y] = art.spots[c.spots[id]]!;
    return { left: `${(x / SCENE_W) * 100}%`, top: `${(y / SCENE_H) * 100}%` };
  };
  return (
    <div>
      <div className="bd-scene" onPointerMove={move} onPointerDown={move}>
        <canvas ref={base} width={SCENE_W} height={SCENE_H} className="bd-px" />
        <canvas ref={dark} width={SCENE_W} height={SCENE_H} className="bd-px" />
        {lit &&
          CLUES.map(
            (id, n) =>
              !found.includes(id) && (
                <button
                  key={id}
                  type="button"
                  className="bd-spot"
                  style={pct(id)}
                  aria-label={`${t("object")} ${n + 1}`}
                  onClick={() => onFind(id)}
                  onFocus={() => {
                    const [x, y] = art.spots[c.spots[id]]!;
                    lamp.current.tx = x;
                    lamp.current.ty = y;
                  }}
                />
              ),
          )}
      </div>
      {lit && found.length < 3 && (
        <button
          type="button"
          className="bd-btn alt small bd-hint"
          disabled={glint > 0}
          onClick={() => {
            state.current.glint = performance.now() + 2600;
            setGlint(1);
            setTimeout(() => setGlint(0), 8000);
          }}
        >
          ✦ {t("hint")}
        </button>
      )}
    </div>
  );
}

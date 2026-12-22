import { useEffect, useRef } from "react";
import {
  bayer,
  box,
  bush,
  disc,
  dither,
  fern,
  line,
  moon,
  moonFace,
  sprig,
  stars,
  type Ctx,
} from "@/lib/dedektif/pixel";
import { seeded } from "@/lib/dedektif/engine";
import { faceAt, isCross, newMood, poke, type Face } from "@/lib/dedektif/moon-mood";

const CELL = 4;
const PAD = 14;
/** Moon centre and radius in screen cells; smaller on phones, where the title is right below it. */
const moonSpot = (w: number, h: number) =>
  w < 160
    ? { x: w - 13, y: 38, r: 9 }
    : { x: Math.round(Math.min(w * 0.96, w - 15)), y: Math.round(Math.max(36, h * 0.2)), r: 13 };
/** True when a card, button or dialog lies between the pointer and the night sky. */
function covered(target: EventTarget | null): boolean {
  for (
    let el = target instanceof Element ? target : null;
    el && !el.classList.contains("bd-root") && el !== document.body;
    el = el.parentElement
  ) {
    if (el.matches("a,button,input,select,label,dialog,[role=dialog]")) return true;
    const css = getComputedStyle(el);
    if (
      css.backgroundImage !== "none" ||
      !/^(transparent|rgba\(.*, 0\))$/.test(css.backgroundColor)
    )
      return true;
  }
  return false;
}
type Layer = { image: HTMLCanvasElement; depth: number };

function layer(w: number, h: number, depth: number, draw: (g: Ctx) => void): Layer {
  const image = document.createElement("canvas");
  image.width = w;
  image.height = h;
  const g = image.getContext("2d");
  if (g) draw(g);
  return { image, depth };
}

/** Night garden: glasshouse in the distance, leaves up close. Layers overlap the edges to allow parallax. */
function buildLayers(w: number, h: number): Layer[] {
  const W = w + PAD * 2,
    r = seeded(404);
  const far: [string, string, string] = ["#123238", "#17424a", "#1f5358"],
    near: [string, string, string] = ["#0a2023", "#103033", "#1a4744"];
  return [
    layer(W, h, 0, (g) => {
      dither(g, ["#0a1730", "#102b47", "#1a4a5c", "#2c6a68"], 0, 0, W, h);
      stars(g, r, Math.round((W * h) / 700), W, h * 0.7);
    }),
    // The moon has its own layer because its face changes; see drawMoon.
    layer(W, h, 3, () => {}),
    layer(W, h, 5, (g) => {
      for (let x = 0; x < W; x++)
        box(g, "#1b4c55", x, h * 0.72 - Math.sin(x / 47) * 12 - Math.sin(x / 17) * 4, 1, h);
      // Glasshouse
      const cx = Math.round(W * 0.5),
        base = Math.round(h * 0.76),
        gw = Math.min(110, Math.round(W * 0.34)),
        top = base - Math.round(gw * 0.34);
      for (let y = 0; y < gw * 0.34; y++)
        for (let x = -gw / 2; x < gw / 2; x++)
          if (bayer(x + 400, y) < 0.32) box(g, "#2f6d68", cx + x, top + y);
      for (let k = 0; k <= gw / 2; k++) {
        const y = Math.round(Math.sqrt(1 - (k / (gw / 2)) ** 2) * gw * 0.17);
        for (const s of [-1, 1]) {
          box(g, "#4f9486", cx + s * k, top - y);
          for (let q = 1; q < y; q++)
            if (bayer(k, q) < 0.24) box(g, "#2f6d68", cx + s * k, top - q);
        }
      }
      for (let x = -gw / 2; x <= gw / 2; x += gw / 10)
        box(g, "#0f2f38", cx + x, top, 1, base - top);
      box(g, "#4f9486", cx - gw / 2, top, gw);
      box(g, "#0f2f38", cx - gw / 2, top + (base - top) / 2, gw);
      for (let i = 0; i < 5; i++) {
        const x = cx - gw * 0.4 + (i * gw) / 5;
        box(g, "#ffd57a", x + 4, top + 7, 2, 2);
        box(g, "#ffe9b0", x + 4, top + 7);
      }
      box(g, "#ffc65c", cx - 4, base - 14, 9, 14);
      box(g, "#fff0b8", cx - 2, base - 12, 5, 12);
      for (let i = 0; i < W / 12; i++) bush(g, r, i * 13, h * 0.8, 7 + r() * 6, far);
    }),
    layer(W, h, 9, (g) => {
      box(g, "#0d2a2e", 0, h * 0.87, W, h);
      for (let i = 0; i < W / 16; i++) {
        const x = i * 17 + r() * 8,
          y = h * 0.89;
        if (i % 3 === 0) fern(g, x, y, 13 + r() * 9, far);
        else
          sprig(
            g,
            x,
            y,
            12 + r() * 16,
            far,
            ["#a34a68", "#a5843a", "#75599a"][i % 3 === 1 ? 0 : 1 + (i % 2)],
          );
      }
    }),
    layer(W, h, 16, (g) => {
      for (let i = 0; i <= W / 24; i++) bush(g, r, i * 25, h + 5, 11 + r() * 6, near);
      for (const s of [0, 1]) {
        const x = s ? W - 6 : 6;
        for (let k = 0; k < 3; k++) fern(g, x + (s ? -1 : 1) * k * 13, h + 2, 40 - k * 9, near);
      }
      // Vines from the top corners
      for (let i = 0; i < 9; i++)
        for (const s of [-1, 1]) {
          const x = s < 0 ? i * 7 : W - i * 7,
            l = 42 - i * 4 + r() * 12;
          line(g, near[1], x, 0, x + Math.sin(i) * 3, l);
          for (let q = i % 4, n = i; q < l; q += 3 + (n % 3), n++) {
            const side = n % 2 ? 1 : -1,
              lx = x + Math.sin(i) * 3 * (q / l) + side * 2;
            box(g, near[2], lx - 1, q, 3);
            box(g, "#2a6a5c", lx, q - 1, 2);
            box(g, near[1], lx + side, q + 1, 2);
          }
        }
    }),
  ];
}

type Fly = { x: number; y: number; vx: number; vy: number; t: number };
type Drift = { x: number; y: number; vx: number; vy: number; t: number; c: string };
type Spark = { x: number; y: number; vx: number; vy: number; life: number; c: string };
const LEAVES = ["#7cc466", "#c9a23c", "#d8783c", "#4f9a62", "#d8576b"];

export function PixelBackground() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current,
      g = canvas?.getContext("2d");
    if (!canvas || !g) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let w = 0,
      h = 0,
      layers: Layer[] = [],
      frame = 0,
      last = 0;
    let flies: Fly[] = [],
      drift: Drift[] = [],
      sparks: Spark[] = [];
    const mouse = { x: -999, y: -999, vx: 0, vy: 0, px: 0, py: 0, on: false };
    // The lantern glow is dithered once and then moved around.
    const R = 34,
      glow = document.createElement("canvas");
    glow.width = glow.height = R * 2;
    const gg = glow.getContext("2d");
    if (gg)
      for (let y = 0; y < R * 2; y++)
        for (let x = 0; x < R * 2; x++) {
          const d = 1 - Math.hypot(x - R, y - R) / R;
          if (d > 0 && d * 0.75 > bayer(x, y))
            box(gg, d > 0.6 ? "rgba(255,226,140,.34)" : "rgba(255,190,90,.2)", x, y);
        }
    const setup = () => {
      w = Math.ceil(window.innerWidth / CELL);
      h = Math.ceil(window.innerHeight / CELL);
      canvas.width = w;
      canvas.height = h;
      layers = buildLayers(w, h);
      const n = Math.min(46, Math.round((w * h) / 2100) + 8);
      flies = Array.from({ length: n }, () => ({
        x: Math.random() * w,
        y: h * (0.25 + Math.random() * 0.7),
        vx: 0,
        vy: 0,
        t: Math.random() * 99,
      }));
      drift = Array.from({ length: Math.round(n * 0.6) }, (_, i) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: 0,
        vy: 0,
        t: Math.random() * 99,
        c: LEAVES[i % 5] as string,
      }));
      drawMoon();
      paint(0);
    };
    let mood = newMood(),
      shown: Face = "calm",
      shake = 0,
      calmDown = 0;
    const drawMoon = () => {
      const sky = layers[1]?.image.getContext("2d");
      if (!sky) return;
      const { x, y, r } = moonSpot(w, h);
      sky.clearRect(0, 0, sky.canvas.width, sky.canvas.height);
      if (shown === "calm") moon(sky, x + PAD, y, r);
      else moonFace(sky, x + PAD, y, r, shown);
    };
    const showMood = () => {
      const now = performance.now(),
        face = faceAt(mood, now);
      clearTimeout(calmDown);
      if (now < mood.until) calmDown = window.setTimeout(showMood, mood.until - now + 20);
      if (face === shown) return;
      shown = face;
      drawMoon();
      if (still.matches) paint(0);
    };
    const overMoon = (e: PointerEvent) => {
      const { x, y, r } = moonSpot(w, h);
      return (
        Math.hypot(e.clientX / CELL - x + mouse.px * 5, e.clientY / CELL - y) < r + 2 &&
        !covered(e.target)
      );
    };
    const paint = (dt: number) => {
      const tx = mouse.on ? mouse.x / w - 0.5 : 0,
        ty = mouse.on ? mouse.y / h - 0.5 : 0;
      mouse.px += (tx - mouse.px) * Math.min(1, dt * 3);
      mouse.py += (ty - mouse.py) * Math.min(1, dt * 3);
      shake = Math.max(0, shake - dt);
      layers.forEach((l, i) => {
        g.drawImage(
          l.image,
          Math.round(-PAD - mouse.px * l.depth * 1.6) +
            (i === 1 && shake > 0 ? Math.round(Math.sin(shake * 60) * 2) : 0),
          i < 2 ? 0 : Math.round(-mouse.py * l.depth * 0.35),
        );
        if (i === 2 && mouse.on)
          g.drawImage(glow, Math.round(mouse.x - R), Math.round(mouse.y - R));
      });
      for (const p of drift) {
        p.t += dt;
        const dx = p.x - mouse.x,
          dy = p.y - mouse.y,
          d = Math.hypot(dx, dy);
        if (d < 26) {
          p.vx += (dx / (d + 1)) * 60 * dt + mouse.vx * dt * 2;
          p.vy += (dy / (d + 1)) * 60 * dt + mouse.vy * dt * 2;
        }
        p.vx += (Math.sin(p.t * 1.3) * 7 - p.vx) * dt * 1.6;
        p.vy += (6 - p.vy) * dt * 1.6;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.y > h + 3) {
          p.y = -3;
          p.x = Math.random() * w;
        }
        if (p.x < -4) p.x = w + 3;
        else if (p.x > w + 4) p.x = -3;
        const flat = Math.sin(p.t * 3) > 0;
        box(g, p.c, p.x, p.y, flat ? 3 : 2, flat ? 1 : 2);
        box(g, p.c, p.x + 1, p.y + 1, flat ? 1 : 2);
      }
      for (const f of flies) {
        f.t += dt;
        const dx = mouse.x - f.x,
          dy = mouse.y - f.y,
          d = Math.hypot(dx, dy);
        f.vx += Math.cos(f.t * 1.7 + f.y) * 14 * dt;
        f.vy += Math.sin(f.t * 1.3 + f.x) * 12 * dt;
        if (mouse.on && d < 75) {
          const pull = d > 14 ? 46 : -60;
          f.vx += ((dx / (d + 1)) * pull - (dy / (d + 1)) * 26) * dt;
          f.vy += ((dy / (d + 1)) * pull + (dx / (d + 1)) * 26) * dt;
        }
        f.vx *= 1 - dt * 1.1;
        f.vy *= 1 - dt * 1.1;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        if (f.x < 0) f.x = w;
        if (f.x > w) f.x = 0;
        if (f.y < h * 0.1) f.vy += 12 * dt;
        if (f.y > h) f.y = h * 0.4;
        const on = Math.sin(f.t * 2.2);
        if (on > -0.4) {
          if (on > 0.3) {
            box(g, "rgba(230,240,120,.32)", f.x - 1, f.y, 3);
            box(g, "rgba(230,240,120,.32)", f.x, f.y - 1, 1, 3);
          }
          box(g, on > 0.3 ? "#fbffb8" : "#b9c45c", f.x, f.y);
        }
      }
      sparks = sparks.filter((s) => (s.life -= dt) > 0);
      for (const s of sparks) {
        s.vy += 22 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        const big = s.life > 0.45;
        box(g, s.c, s.x, s.y, big ? 2 : 1, big ? 2 : 1);
      }
      mouse.vx *= 0.85;
      mouse.vy *= 0.85;
    };
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (now - last < 32) return;
      const dt = Math.min(0.06, (now - last) / 1000);
      last = now;
      paint(dt);
    };
    const run = () => {
      cancelAnimationFrame(frame);
      if (still.matches || document.hidden) return;
      last = performance.now();
      frame = requestAnimationFrame(loop);
    };
    const move = (e: PointerEvent) => {
      const x = e.clientX / CELL,
        y = e.clientY / CELL;
      if (mouse.on) {
        mouse.vx = (x - mouse.x) * 6;
        mouse.vy = (y - mouse.y) * 6;
      }
      mouse.x = x;
      mouse.y = y;
      mouse.on = true;
      if (e.pointerType === "mouse") {
        const root = canvas.closest<HTMLElement>(".bd-root");
        if (root) root.style.cursor = overMoon(e) ? "pointer" : "";
      }
      if (!still.matches && sparks.length < 70 && Math.random() < 0.4)
        sparks.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 14,
          vy: -Math.random() * 10,
          life: 0.5 + Math.random() * 0.4,
          c: Math.random() < 0.5 ? "#ffd57a" : "#fff3c4",
        });
    };
    const press = (e: PointerEvent) => {
      if (overMoon(e)) {
        mood = poke(mood, performance.now());
        if (isCross(mood, performance.now())) shake = 0.5;
        showMood();
      }
      if (still.matches) return;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2,
          v = 16 + Math.random() * 24;
        sparks.push({
          x: e.clientX / CELL,
          y: e.clientY / CELL,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 8,
          life: 0.6 + Math.random() * 0.4,
          c: LEAVES[i % 5] as string,
        });
      }
    };
    const leave = () => {
      mouse.on = false;
      mouse.x = mouse.y = -999;
    };
    const lift = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") leave();
    };
    let timer = 0;
    const resize = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (
          Math.ceil(window.innerWidth / CELL) !== w ||
          Math.abs(Math.ceil(window.innerHeight / CELL) - h) > 25
        )
          setup();
      }, 120);
    };
    setup();
    run();
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", press, { passive: true });
    window.addEventListener("pointerup", lift);
    window.addEventListener("resize", resize);
    document.documentElement.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", run);
    still.addEventListener("change", run);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      clearTimeout(calmDown);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", press);
      window.removeEventListener("pointerup", lift);
      window.removeEventListener("resize", resize);
      document.documentElement.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", run);
      still.removeEventListener("change", run);
    };
  }, []);
  return <canvas ref={ref} className="bd-background" aria-hidden="true" />;
}

import type { Face } from "./moon-mood";
import type { Look } from "./engine";
import { seeded, type Rand } from "./engine";

/** Everything here is drawn at low resolution in code and scaled up by CSS. */
export type Ctx = CanvasRenderingContext2D;
export const SCENE_W = 240;
export const SCENE_H = 135;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bayer = (x: number, y: number) =>
  ((BAYER[(y & 3) * 4 + (x & 3)] as number) + 0.5) / 16;

export function box(g: Ctx, c: string, x: number, y: number, w = 1, h = 1) {
  g.fillStyle = c;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
export function disc(g: Ctx, c: string, cx: number, cy: number, rx: number, ry = rx) {
  g.fillStyle = c;
  for (let y = -Math.ceil(ry); y <= ry; y++) {
    const k = 1 - (y * y) / ((ry + 0.3) * (ry + 0.3));
    if (k <= 0) continue;
    const w = Math.round(rx * Math.sqrt(k));
    g.fillRect(Math.round(cx) - w, Math.round(cy) + y, w * 2 + 1, 1);
  }
}
export function line(g: Ctx, c: string, x0: number, y0: number, x1: number, y1: number, w = 1) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= n; i++) box(g, c, x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, w, w);
}
/** Vertical blend between colours using an ordered dither instead of smooth steps. */
export function dither(g: Ctx, colors: string[], x: number, y: number, w: number, h: number) {
  for (let j = 0; j < h; j++) {
    const t = (j / Math.max(1, h - 1)) * (colors.length - 1);
    const i = Math.min(colors.length - 2, Math.floor(t));
    const f = t - i;
    for (let k = 0; k < 4; k++) {
      g.fillStyle = colors[f > bayer(x + k, y + j) ? i + 1 : i] as string;
      for (let q = k; q < w; q += 4) g.fillRect(x + q, y + j, 1, 1);
    }
  }
}
export function moon(g: Ctx, x: number, y: number, r: number) {
  disc(g, "#f6ecc9", x, y, r);
  disc(g, "#e2d3a4", x + r * 0.3, y + r * 0.25, r * 0.28);
  disc(g, "#e2d3a4", x - r * 0.4, y - r * 0.2, r * 0.18);
  disc(g, "#e2d3a4", x - r * 0.15, y + r * 0.55, r * 0.14);
}
/** Pixel faces for the moon, drawn around its centre. `#` is ink, `o` blush, `r` red, `w` white. */
const MOON_FACES: Record<Exclude<Face, "calm">, readonly string[]> = {
  // :)
  smile: [
    "..##.........##..",
    "..##.........##..",
    "..##.........##..",
    ".................",
    "oo.............oo",
    "oo..#.......#..oo",
    ".....##...##.....",
    ".......###.......",
  ],
  // :3
  cat: [
    "..##.........##..",
    "..##.........##..",
    "..##.........##..",
    ".................",
    "oo.....###.....oo",
    "oo.#....#....#.oo",
    "...#...#.#...#...",
    "....###...###....",
  ],
  // :D
  grin: [
    "..##.........##..",
    "..##.........##..",
    "..##.........##..",
    ".................",
    "oo.###########.oo",
    "oo.#wwwwwwwww#.oo",
    "....#rrrrrrr#....",
    ".....#######.....",
  ],
  // ;)
  wink: [
    "..##.............",
    "..##........###..",
    "..##.......#...#.",
    ".................",
    "oo.............oo",
    "oo..#.......#..oo",
    ".....##...##.....",
    ".......###.......",
  ],
  // ^_^
  joy: [
    "..##.........##..",
    ".#..#.......#..#.",
    "#....#.....#....#",
    ".................",
    "oo...#######...oo",
    "oo...#rrrrr#...oo",
    "......#rrr#......",
    ".......###.......",
  ],
  // :O
  wow: [
    ".###.........###.",
    ".#w#.........#w#.",
    ".###.........###.",
    ".................",
    "oo.....###.....oo",
    "oo....#rrr#....oo",
    "......#rrr#......",
    ".......###.......",
  ],
  // <3
  love: [
    "r.r...........r.r",
    "rrr...........rrr",
    ".r.............r.",
    ".................",
    "oo.............oo",
    "oo..#.......#..oo",
    ".....##...##.....",
    ".......###.......",
  ],
  // >:(
  angry: [
    "##.............##",
    "..##.........##..",
    "...##.......##...",
    "..##.........##..",
    "..##.........##..",
    ".......###.......",
    ".....##...##.....",
    "....#.......#....",
  ],
  // >:/
  grumpy: [
    "##.............##",
    "..##.........##..",
    "...##.......##...",
    "..##.........##..",
    "..##.........##..",
    "..........###....",
    ".......###.......",
    "....###..........",
  ],
};
export function moonFace(g: Ctx, x: number, y: number, r: number, face: Exclude<Face, "calm">) {
  const cross = face === "angry" || face === "grumpy";
  disc(g, cross ? "#f2b48c" : "#f6ecc9", x, y, r);
  if (cross) disc(g, "#f6c9a0", x, y + r * 0.2, r * 0.7);
  const ink: Record<string, string> = {
    "#": cross ? "#5a1f1c" : "#4a3426",
    o: "#f0a890",
    r: "#d8576b",
    w: "#fffdf2",
  };
  MOON_FACES[face].forEach((row, j) =>
    [...row].forEach((c, i) => {
      const colour = ink[c];
      if (colour) box(g, colour, Math.round(x) - 8 + i, Math.round(y) - 5 + j);
    }),
  );
}
export function stars(g: Ctx, r: Rand, n: number, w: number, h: number) {
  for (let i = 0; i < n; i++) {
    const x = r() * w,
      y = r() * h;
    box(g, r() < 0.3 ? "#f6ecc9" : "#7fa3a8", x, y);
    if (r() < 0.08) {
      box(g, "#7fa3a8", x - 1, y, 3);
      box(g, "#7fa3a8", x, y - 1, 1, 3);
      box(g, "#fff8de", x, y);
    }
  }
}

type Greens = [dark: string, mid: string, light: string];
const LEAF: Greens = ["#1f5a3c", "#38894f", "#7cc466"];
const TEAL: Greens = ["#17504d", "#2a7a6c", "#62b795"];
const OLIVE: Greens = ["#4a5a24", "#7a8c35", "#b9c45c"];

export function bush(
  g: Ctx,
  r: Rand,
  x: number,
  y: number,
  size: number,
  c: Greens = LEAF,
  bloom?: string,
) {
  const blobs = Array.from(
    { length: 7 },
    () => [x + (r() - 0.5) * size * 1.6, y - r() * size * 0.9, size * (0.3 + r() * 0.25)] as const,
  );
  for (const [bx, by, br] of blobs) disc(g, c[0], bx, by + 1, br + 1);
  for (const [bx, by, br] of blobs) disc(g, c[1], bx, by, br);
  for (const [bx, by, br] of blobs) {
    for (let i = 0; i < br * 2; i++)
      box(g, c[2], bx - br * 0.6 + r() * br, by - br * 0.7 + r() * br * 0.8, r() < 0.4 ? 2 : 1);
    if (bloom)
      for (let i = 0; i < 3; i++) {
        const fx = bx + (r() - 0.5) * br * 1.5,
          fy = by + (r() - 0.5) * br * 1.5;
        box(g, bloom, fx - 1, fy, 3);
        box(g, bloom, fx, fy - 1, 1, 3);
        box(g, "#fff0b8", fx, fy);
      }
  }
}
/** Upright plant with paired leaves. */
export function sprig(g: Ctx, x: number, y: number, h: number, c: Greens = LEAF, bloom?: string) {
  box(g, c[0], x, y - h, 1, h);
  for (let i = 3; i < h; i += 4) {
    const w = Math.max(2, Math.round((1 - i / h) * 5 + 2));
    for (const s of [-1, 1])
      for (let k = 1; k <= w; k++) {
        box(
          g,
          k === w ? c[2] : c[1],
          x + s * k,
          y - i - Math.round(k * 0.6),
          1,
          k > 1 && k < w ? 2 : 1,
        );
      }
  }
  if (bloom) {
    disc(g, bloom, x, y - h - 1, 2);
    box(g, "#fff0b8", x, y - h - 1);
  }
}
export function fern(g: Ctx, x: number, y: number, size: number, c: Greens = LEAF) {
  for (const [a, k] of [
    [-1, 1],
    [-0.55, 1.15],
    [0, 1.25],
    [0.55, 1.15],
    [1, 1],
  ] as const) {
    for (let i = 0; i < size * k; i++) {
      const t = i / (size * k),
        px = x + a * size * t,
        py = y - size * k * (t - t * t * 0.55 * Math.abs(a) * 1.6);
      box(g, c[0], px, py);
      if (i % 2 === 0) {
        const w = Math.round((1 - t) * 3) + 1;
        box(g, c[1], px - w, py, w);
        box(g, i % 4 ? c[1] : c[2], px + 1, py, w);
      }
    }
  }
}
function pot(
  g: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  c = ["#7c3c2a", "#a9553a", "#cf7a50"],
) {
  box(g, c[1] as string, x - w / 2 + 1, y - h, w - 2, h);
  box(g, c[0] as string, x + w / 2 - 3, y - h, 2, h);
  box(g, c[1] as string, x - w / 2, y - h, w, 3);
  box(g, c[2] as string, x - w / 2, y - h, w - 2, 1);
  box(g, c[2] as string, x - w / 2 + 2, y - h + 4, 1, h - 5);
}
function planks(g: Ctx, y: number, a: string, b: string, line_: string) {
  box(g, a, 0, y, SCENE_W, SCENE_H - y);
  let step = 3;
  for (let j = y; j < SCENE_H; j += step, step += 1.4) {
    box(g, line_, 0, j, SCENE_W, 1);
    box(g, b, 0, j + 1, SCENE_W, 1);
    for (let i = (j * 37) % 53; i < SCENE_W; i += 53) box(g, line_, i, j, 1, step);
  }
}
function hangingLamp(g: Ctx, x: number, y: number, c = "#ffc65c") {
  box(g, "#241a18", x, 0, 1, y);
  box(g, "#5b3a25", x - 3, y, 7, 2);
  box(g, c, x - 2, y + 2, 5, 5);
  box(g, "#fff3c4", x - 1, y + 3, 2, 3);
  box(g, "#5b3a25", x - 3, y + 7, 7, 1);
}

export type Light = readonly [x: number, y: number, r: number];
export type SceneArt = {
  draw: (g: Ctx) => void;
  lights: readonly Light[];
  spots: readonly (readonly [number, number])[];
};

const greenhouse: SceneArt = {
  lights: [
    [120, 24, 46],
    [186, 22, 30],
  ],
  spots: [
    [34, 87],
    [83, 113],
    [149, 116],
    [205, 88],
    [112, 74],
    [62, 46],
  ],
  draw(g) {
    const r = seeded(11);
    dither(g, ["#0d2136", "#16405a", "#2a6e70", "#5a9c7a"], 0, 0, SCENE_W, 84);
    stars(g, r, 40, SCENE_W, 45);
    moon(g, 186, 22, 10);
    for (let i = 0; i < 16; i++) disc(g, "#1a4f4e", i * 17, 84, 9 + r() * 7, 12 + r() * 14);
    // Iron frame and glass
    for (let x = 0; x <= SCENE_W; x += 30) {
      box(g, "#0f2b30", x - 1, 18, 3, 68);
      box(g, "#5f978f", x - 1, 18, 1, 68);
    }
    for (const y of [18, 52]) {
      box(g, "#0f2b30", 0, y, SCENE_W, 3);
      box(g, "#5f978f", 0, y, SCENE_W, 1);
    }
    line(g, "#0f2b30", 0, 18, 120, -8, 3);
    line(g, "#0f2b30", 120, -8, 240, 18, 3);
    for (const x of [30, 60, 90, 150, 180, 210]) box(g, "#0f2b30", x, 0, 2, 20);
    g.globalAlpha = 0.13;
    for (const x of [8, 68, 128, 188])
      for (let k = 0; k < 28; k++) box(g, "#d8fff0", x + 18 - k * 0.5, 23 + k, 4, 1);
    g.globalAlpha = 1;
    // Tiled path
    box(g, "#3b4a47", 0, 84, SCENE_W, 51);
    for (let j = 0, y = 84; y < SCENE_H; j++, y += 6 + j) {
      box(g, "#25312f", 0, y, SCENE_W, 1);
      for (let i = -9; i < 10; i++)
        line(
          g,
          "#25312f",
          120 + i * (14 + j * 5),
          y,
          120 + i * (19 + j * 5),
          Math.min(SCENE_H, y + 6 + j),
        );
    }
    // Benches
    for (const [x, w] of [
      [0, 88],
      [152, 88],
    ] as const) {
      box(g, "#3c2618", x, 104, w, 14);
      box(g, "#7d5230", x, 98, w, 6);
      box(g, "#a87443", x, 98, w, 1);
      box(g, "#281810", x, 104, w, 2);
      for (let k = x + 5; k < x + w; k += 20) box(g, "#5a3820", k, 104, 4, 26);
    }
    const potted: [number, number, string, string?][] = [
      [12, 16, "f"],
      [33, 12, "s", "#e8628a"],
      [56, 15, "b"],
      [77, 11, "s", "#f3c74e"],
      [164, 12, "s", "#b58ae8"],
      [185, 16, "f"],
      [207, 14, "b", "#f08a5a"],
      [229, 13, "s", "#e8628a"],
    ];
    for (const [x, h, kind, bloom] of potted) {
      if (kind === "f") fern(g, x, 90, 16, TEAL);
      else if (kind === "b") bush(g, r, x, 86, 13, LEAF, bloom);
      else for (const d of [-4, 0, 4]) sprig(g, x + d, 90, h + 7 - Math.abs(d), LEAF, bloom);
      pot(g, x, 98, 14, 10);
    }
    for (const x of [44, 104, 166]) {
      box(g, "#1b2724", x - 5, 0, 1, 30);
      box(g, "#1b2724", x + 5, 0, 1, 30);
      box(g, "#7d5230", x - 7, 30, 15, 5);
      box(g, "#a87443", x - 7, 30, 15, 1);
      bush(g, r, x, 30, 9, LEAF, x === 104 ? "#f3a0b8" : undefined);
      for (let k = -8; k <= 8; k += 4) {
        const l = 6 + r() * 14;
        for (let q = 0; q < l; q += 3) {
          const s = q % 2 ? 1 : -1;
          box(g, LEAF[0], x + k, 32 + q, 1, 3);
          box(g, LEAF[1], x + k + s, 33 + q, 2);
          box(g, LEAF[2], x + k + s, 32 + q);
        }
      }
    }
    hangingLamp(g, 120, 18);
    bush(g, r, 2, 134, 15, TEAL);
    bush(g, r, 238, 134, 16, TEAL, "#f3c74e");
    // Watering can
    box(g, "#5d8a94", 116, 104, 14, 11);
    box(g, "#8fc0c4", 116, 104, 14, 1);
    box(g, "#3f656e", 127, 105, 3, 10);
    line(g, "#5d8a94", 115, 110, 107, 103, 2);
    box(g, "#8fc0c4", 105, 101, 4, 3);
    line(g, "#3f656e", 130, 105, 134, 110);
    line(g, "#3f656e", 134, 110, 130, 113);
  },
};

const lab: SceneArt = {
  lights: [
    [60, 30, 40],
    [172, 60, 36],
  ],
  spots: [
    [24, 78],
    [92, 80],
    [140, 118],
    [214, 78],
    [52, 119],
    [196, 32],
  ],
  draw(g) {
    const r = seeded(23);
    dither(g, ["#1b3a47", "#285765", "#2f6670"], 0, 0, SCENE_W, 92);
    for (let y = 0; y < 92; y += 10)
      for (let x = (y / 10) % 2 ? 0 : 10; x < SCENE_W; x += 20) {
        box(g, "#1b3f4b", x, y, 1, 10);
        box(g, "#1b3f4b", x - 10, y, 20, 1);
      }
    // Window
    box(g, "#d9c9a0", 38, 8, 46, 46);
    dither(g, ["#0d2136", "#1b4a63", "#3a7d7c"], 41, 11, 40, 40);
    moon(g, 68, 23, 7);
    for (let i = 0; i < 12; i++) box(g, "#cfe8df", 42 + r() * 38, 12 + r() * 24);
    for (let i = 0; i < 6; i++) disc(g, "#143a40", 44 + i * 7, 51, 4, 5 + r() * 6);
    box(g, "#d9c9a0", 60, 11, 2, 40);
    box(g, "#d9c9a0", 41, 30, 40, 2);
    box(g, "#a8946a", 36, 54, 50, 3);
    box(g, "#4a2f1e", 38, 57, 46, 1);
    // Botanical chart
    box(g, "#8a5c36", 98, 8, 34, 2);
    box(g, "#efe2bd", 99, 10, 32, 42);
    box(g, "#cdb98a", 129, 10, 2, 42);
    box(g, "#8a5c36", 98, 52, 34, 2);
    fern(g, 114, 42, 17, LEAF);
    box(g, "#9a8860", 104, 46, 20, 1);
    box(g, "#9a8860", 107, 48, 14, 1);
    // Shelves
    const glass = ["#e8628a", "#7cc466", "#f3c74e", "#62b7c9", "#b58ae8", "#f08a5a"];
    for (const y of [28, 52]) {
      box(g, "#5a3820", 146, y, 88, 4);
      box(g, "#a87443", 146, y, 88, 1);
      for (let x = 149, i = 0; x < 228; i++) {
        const w = 6 + Math.floor(r() * 5),
          h = 9 + Math.floor(r() * 8),
          c = glass[Math.floor(r() * 6)] as string;
        box(g, "#bfe3dc", x, y - h, w, h);
        box(g, c, x + 1, y - h * 0.65, w - 2, h * 0.65 - 1);
        box(g, "#f3fffb", x + 1, y - h + 2, 1, h - 4);
        box(g, "#8a5c36", x + 1, y - h - 2, w - 2, 2);
        x += w + 3 + (i % 3);
      }
    }
    // Floor
    box(g, "#2a4550", 0, 92, SCENE_W, 43);
    for (let j = 0, y = 92; y < SCENE_H; j++, y += 6 + j * 2)
      for (let i = -9; i < 10; i++) {
        const w = 18 + j * 6;
        box(g, (i + j) % 2 ? "#33505a" : "#426773", 120 + i * w, y, w + 1, 6 + j * 2);
      }
    // Bench
    box(g, "#dbe6da", 0, 84, SCENE_W, 6);
    box(g, "#fbfff2", 0, 84, SCENE_W, 1);
    box(g, "#93a89f", 0, 89, SCENE_W, 2);
    box(g, "#2a4a52", 6, 91, 74, 26);
    box(g, "#2a4a52", 158, 91, 78, 26);
    for (const x of [9, 45, 161, 199]) {
      box(g, "#3d6871", x, 94, 32, 20);
      box(g, "#56848a", x, 94, 32, 1);
      box(g, "#f3c74e", x + 13, 98, 6, 2);
    }
    // Microscope
    box(g, "#1a2328", 166, 80, 22, 4);
    box(g, "#39474d", 166, 80, 22, 1);
    line(g, "#1a2328", 184, 80, 186, 62, 4);
    box(g, "#1a2328", 170, 74, 14, 2);
    line(g, "#dbe6da", 174, 54, 180, 68, 5);
    line(g, "#93a89f", 178, 55, 183, 67, 1);
    box(g, "#1a2328", 171, 51, 8, 4);
    box(g, "#f3c74e", 179, 69, 3, 4);
    box(g, "#fff3c4", 173, 77, 6, 2);
    // Toppled tubes
    box(g, "#8a5c36", 104, 80, 24, 3);
    for (let i = 0; i < 4; i++) {
      box(g, "#bfe3dc", 106 + i * 5, 72 + (i % 2), 3, 9);
      box(g, glass[i] as string, 106 + i * 5, 76, 3, 4);
    }
    line(g, "#bfe3dc", 132, 82, 142, 81, 2);
    g.globalAlpha = 0.8;
    disc(g, "#7cc466", 148, 83, 6, 1);
    g.globalAlpha = 1;
    // Flask over a flame
    disc(g, "#bfe3dc", 38, 75, 6);
    disc(g, "#b58ae8", 38, 77, 5, 4);
    box(g, "#bfe3dc", 36, 62, 4, 9);
    box(g, "#f3fffb", 34, 73, 1, 3);
    for (const x of [52, 60, 68]) {
      box(g, "#efe2bd", x, 81, 6, 3);
      box(g, "#7cc466", x + 1, 79, 4, 2);
    }
    // Stool
    box(g, "#a9553a", 108, 104, 22, 4);
    box(g, "#cf7a50", 108, 104, 22, 1);
    line(g, "#1a2328", 112, 108, 108, 130);
    line(g, "#1a2328", 126, 108, 130, 130);
    box(g, "#1a2328", 111, 119, 17, 1);
  },
};

const archive: SceneArt = {
  lights: [
    [151, 70, 44],
    [30, 26, 26],
  ],
  spots: [
    [22, 119],
    [96, 78],
    [178, 80],
    [222, 116],
    [70, 42],
    [126, 120],
  ],
  draw(g) {
    const r = seeded(37);
    dither(g, ["#2b1d1b", "#46302a", "#553a2d"], 0, 0, SCENE_W, 95);
    const books = ["#7b3f35", "#2f5d52", "#b9853c", "#4a5a7c", "#8a5c36", "#5f7a3c", "#a65a4a"];
    const shelf = (x: number, w: number) => {
      box(g, "#2a1810", x, 4, w, 90);
      box(g, "#7d5230", x, 4, 3, 90);
      box(g, "#7d5230", x + w - 3, 4, 3, 90);
      box(g, "#a87443", x, 4, 1, 90);
      box(g, "#a87443", x - 1, 2, w + 2, 3);
      for (let y = 26; y < 95; y += 22) {
        box(g, "#7d5230", x, y, w, 3);
        box(g, "#a87443", x, y, w, 1);
        for (let b = x + 4; b < x + w - 7;) {
          const bw = 3 + Math.floor(r() * 3),
            bh = 12 + Math.floor(r() * 6),
            c = books[Math.floor(r() * 7)] as string;
          if (r() < 0.12) {
            b += 4;
            continue;
          }
          box(g, c, b, y - bh, bw, bh);
          box(g, "#e9d6a4", b, y - bh + 3, bw, 1);
          box(g, "rgba(255,255,255,.18)", b, y - bh, 1, bh);
          b += bw;
        }
      }
    };
    shelf(4, 62);
    shelf(172, 64);
    // Framed specimens
    const frame = (x: number, y: number, w: number, h: number, draw: () => void) => {
      box(g, "#c08a45", x, y, w, h);
      box(g, "#7d5230", x, y + h - 1, w, 1);
      box(g, "#efe2bd", x + 2, y + 2, w - 4, h - 4);
      draw();
      box(g, "#9a8860", x + 6, y + h - 6, w - 12, 1);
    };
    frame(76, 10, 26, 36, () => fern(g, 89, 36, 9, OLIVE));
    frame(108, 8, 28, 40, () => {
      sprig(g, 122, 40, 24, LEAF, "#d8576b");
    });
    frame(142, 12, 24, 32, () => {
      for (const d of [-4, 0, 4])
        sprig(g, 154 + d, 37 - Math.abs(d), 10, TEAL, d ? undefined : "#b58ae8");
    });
    planks(g, 95, "#6b4429", "#7d5230", "#452a19");
    // Rug
    for (let j = 0; j < 24; j++) {
      const w = 92 + j * 1.6;
      box(
        g,
        j < 2 || j > 21 ? "#e0b45c" : j % 6 < 2 ? "#8d3340" : "#6d2636",
        120 - w / 2,
        108 + j,
        w,
      );
    }
    for (let i = 0; i < 7; i++) {
      disc(g, "#e0b45c", 84 + i * 12, 120, 3);
      disc(g, "#2f5d52", 84 + i * 12, 120, 1);
    }
    // Desk
    box(g, "#4b2d1a", 82, 88, 88, 26);
    box(g, "#8a5c36", 78, 83, 96, 5);
    box(g, "#c08a45", 78, 83, 96, 1);
    box(g, "#2a1810", 82, 88, 88, 1);
    for (const x of [86, 142]) {
      box(g, "#6b4429", x, 92, 24, 9);
      box(g, "#6b4429", x, 103, 24, 9);
      box(g, "#e0b45c", x + 10, 96, 4, 1);
      box(g, "#e0b45c", x + 10, 107, 4, 1);
    }
    // Lamp, open sheet, ink
    box(g, "#c08a45", 148, 80, 10, 3);
    box(g, "#e0b45c", 152, 68, 2, 12);
    box(g, "#2f8060", 144, 61, 18, 7);
    box(g, "#62b795", 145, 61, 16, 1);
    box(g, "#fff3c4", 146, 68, 14, 1);
    box(g, "#efe2bd", 106, 80, 26, 3);
    box(g, "#fff8de", 106, 80, 26, 1);
    box(g, "#cdb98a", 118, 80, 1, 3);
    box(g, "#22304a", 137, 78, 5, 5);
    line(g, "#efe2bd", 140, 77, 144, 69);
    // Ladder
    line(g, "#a87443", 50, 118, 62, 8, 2);
    line(g, "#a87443", 66, 118, 74, 8, 2);
    for (let i = 0; i < 9; i++)
      line(g, "#c08a45", 51 + i * 1.3, 110 - i * 12, 67 + i * 0.9, 110 - i * 12);
    box(g, "#8a5c36", 196, 108, 22, 16);
    box(g, "#c08a45", 196, 108, 22, 2);
    for (const x of [199, 205, 211]) box(g, "#efe2bd", x, 100, 4, 8);
    hangingLamp(g, 30, 18, "#ffb04a");
  },
};

const bazaar: SceneArt = {
  lights: [
    [36, 34, 34],
    [92, 28, 32],
    [150, 32, 34],
    [206, 28, 34],
  ],
  spots: [
    [18, 122],
    [74, 76],
    [122, 116],
    [172, 77],
    [224, 120],
    [122, 60],
  ],
  draw(g) {
    const r = seeded(51);
    dither(g, ["#2a1c2c", "#4b2d38", "#6f4238"], 0, 0, SCENE_W, 95);
    // Vaulted ceiling
    for (const cx of [40, 120, 200]) {
      for (let a = 0; a <= 60; a++) {
        const t = (a / 60) * Math.PI;
        box(
          g,
          a % 8 < 4 ? "#d9a25a" : "#a9553a",
          cx + Math.cos(t) * 38 - 2,
          52 - Math.sin(t) * 44,
          4,
          4,
        );
      }
      disc(g, "#20162a", cx, 52, 33, 38);
      box(g, "#20162a", cx - 33, 52, 67, 40);
    }
    for (const x of [0, 80, 160, 240]) {
      box(g, "#8a5138", x - 5, 48, 10, 48);
      box(g, "#b8764a", x - 5, 48, 2, 48);
      box(g, "#d9a25a", x - 7, 46, 14, 4);
    }
    dither(g, ["#1b2a4a", "#3b3a5e"], 98, 26, 45, 60);
    stars(g, r, 1, 1, 1);
    moon(g, 128, 34, 5);
    for (let i = 0; i < 5; i++) {
      const h = 14 + r() * 22;
      box(g, "#171a33", 98 + i * 9, 88 - h, 9, h);
      box(g, "#f3c74e", 100 + i * 9, 92 - h, 2, 2);
    }
    // Shelves of jars
    const jar = ["#c8472f", "#e8a530", "#7a8c35", "#a9553a", "#d8576b", "#efd9a0", "#6b4a8a"];
    for (const x0 of [10, 172])
      for (const y of [42, 60]) {
        box(g, "#7d5230", x0, y, 60, 3);
        box(g, "#c08a45", x0, y, 60, 1);
        for (let i = 0; i < 6; i++) {
          const c = jar[Math.floor(r() * 7)] as string;
          box(g, "#e6d9c0", x0 + 2 + i * 10, y - 11, 7, 11);
          box(g, c, x0 + 3 + i * 10, y - 8, 5, 7);
          box(g, "#5a3820", x0 + 2 + i * 10, y - 13, 7, 2);
        }
      }
    // Floor
    box(g, "#5d4b46", 0, 94, SCENE_W, 41);
    for (let j = 0, y = 94; y < SCENE_H; j++, y += 6 + j)
      for (let i = -1; i < 14; i++) {
        const w = 22 + j * 3;
        box(g, "#463733", i * w + (j % 2) * 11, y, 1, 6 + j);
        box(g, "#463733", 0, y, SCENE_W, 1);
        box(g, "#75605a", i * w + (j % 2) * 11 + 1, y + 1, w - 4, 1);
      }
    // Awnings and counters
    for (const x0 of [0, 162]) {
      for (let i = 0; i < 13; i++) {
        box(g, i % 2 ? "#efe2bd" : "#2f8060", x0 + i * 6, 62, 6, 5);
        disc(g, i % 2 ? "#efe2bd" : "#2f8060", x0 + 2 + i * 6, 67, 2);
      }
      box(g, "#6b4429", x0, 86, 78, 22);
      box(g, "#a87443", x0, 82, 78, 4);
      box(g, "#d9a25a", x0, 82, 78, 1);
      for (let i = 0; i < 6; i++) box(g, "#4b2d1a", x0 + i * 14, 87, 1, 21);
      const spice = ["#c8472f", "#e8a530", "#7a8c35", "#8a4a2a", "#d8576b"];
      for (let i = 0; i < 5; i++) {
        if ((x0 === 0 && i === 4) || (x0 === 162 && i === 0)) continue;
        const cx = x0 + 9 + i * 15;
        for (let k = 0; k < 9; k++) box(g, spice[i] as string, cx - k * 0.7, 71 + k, k * 1.4 + 1);
        box(g, "rgba(255,255,255,.35)", cx - 1, 73, 1, 3);
        box(g, "#5a3820", cx - 7, 79, 14, 4);
        box(g, "#a87443", cx - 7, 79, 14, 1);
      }
    }
    // Sacks
    for (const [x, y, c] of [
      [28, 128, "#7a8c35"],
      [54, 131, "#e8a530"],
      [184, 130, "#d8576b"],
      [206, 127, "#c8472f"],
    ] as const) {
      disc(g, "#a98a5c", x, y - 6, 10, 9);
      disc(g, "#cbb07c", x - 2, y - 7, 7, 6);
      box(g, "#e0cfa2", x - 9, y - 15, 19, 3);
      disc(g, c, x, y - 15, 7, 3);
      box(g, "rgba(255,255,255,.3)", x - 3, y - 17, 3);
    }
    // Herb bundles
    for (const x of [16, 62, 180, 228]) {
      box(g, "#3a2a20", x, 0, 1, 14);
      box(g, "#d9a25a", x - 2, 14, 5, 2);
      for (let k = -4; k <= 4; k++)
        line(g, k % 2 ? OLIVE[1] : OLIVE[2], x, 16, x + k, 27 - Math.abs(k));
    }
    // Coloured lanterns
    for (const [x, y, c] of [
      [36, 24, "#ff8a5a"],
      [92, 18, "#ffd15c"],
      [150, 22, "#7fd6c0"],
      [206, 18, "#ff9ab0"],
    ] as const) {
      box(g, "#1b1420", x, 0, 1, y);
      box(g, "#d9a25a", x - 2, y, 5, 2);
      disc(g, c, x, y + 8, 6, 7);
      disc(g, "#fff3c4", x - 1, y + 7, 2, 3);
      for (const d of [-4, 4]) box(g, "rgba(0,0,0,.25)", x + d, y + 4, 1, 8);
      box(g, "#d9a25a", x - 2, y + 15, 5, 2);
    }
  },
};

const garden: SceneArt = {
  lights: [
    [58, 66, 34],
    [196, 66, 32],
    [124, 20, 40],
  ],
  spots: [
    [26, 112],
    [92, 88],
    [128, 122],
    [178, 112],
    [222, 96],
    [60, 122],
  ],
  draw(g) {
    const r = seeded(77);
    dither(g, ["#0c1c36", "#17406a", "#2e6f86", "#7fae8c"], 0, 0, SCENE_W, 74);
    stars(g, r, 75, SCENE_W, 52);
    moon(g, 124, 20, 11);
    for (let x = 0; x < SCENE_W; x++) {
      box(g, "#2a5a68", x, 58 - Math.sin(x / 26) * 7 - Math.sin(x / 9) * 2, 1, 30);
      box(g, "#1d4a50", x, 68 - Math.sin(x / 19 + 2) * 6, 1, 26);
    }
    for (let i = 0; i < 26; i++) {
      const x = r() * 240,
        h = 8 + r() * 12;
      for (let k = 0; k < h; k++) box(g, "#153c40", x - k * 0.3, 76 - h + k, k * 0.6 + 1);
    }
    dither(g, ["#2a6146", "#38784c", "#2c6040"], 0, 76, SCENE_W, 59);
    for (let i = 0; i < 260; i++) {
      const x = r() * 240,
        y = 78 + r() * 57;
      box(g, r() < 0.5 ? "#53995a" : "#235239", x, y, 1, 2);
    }
    // Pavilion
    box(g, "#e8dcb8", 104, 60, 3, 26);
    box(g, "#e8dcb8", 142, 60, 3, 26);
    box(g, "#e8dcb8", 117, 60, 2, 24);
    box(g, "#e8dcb8", 130, 60, 2, 24);
    box(g, "#a99a70", 106, 60, 1, 26);
    box(g, "#a99a70", 144, 60, 1, 26);
    for (let k = 0; k < 15; k++)
      box(g, k % 4 ? "#a9553a" : "#cf7a50", 124 - 8 - k * 1.2, 46 + k, 17 + k * 2.4);
    box(g, "#f3c74e", 124, 41, 1, 5);
    box(g, "#7a6d50", 100, 84, 49, 4);
    box(g, "#cbbd90", 100, 84, 49, 1);
    box(g, "#e8dcb8", 107, 76, 10, 1);
    box(g, "#e8dcb8", 132, 76, 10, 1);
    // Path
    for (let y = 88; y < SCENE_H; y++) {
      const w = 12 + (y - 88) * 0.9,
        cx = 124 + Math.sin((y - 88) / 13) * 9;
      box(g, "#a89a74", cx - w / 2, y, w);
      if (y % 4 === 0) for (let k = 0; k < 3; k++) box(g, "#7d7152", cx - w / 2 + r() * w, y, 3);
      box(g, "#cfc196", cx - w / 2, y);
    }
    // Pond
    disc(g, "#5f7a5c", 190, 118, 36, 12);
    disc(g, "#174a68", 190, 118, 33, 10);
    disc(g, "#2a6e8e", 186, 116, 25, 6);
    for (let k = 0; k < 6; k++)
      box(g, "#f6ecc9", 183 - (k % 3) * 2, 113 + k * 1.5, 7 + (k % 2) * 4);
    for (const [x, y] of [
      [170, 121],
      [206, 114],
      [200, 123],
    ] as const) {
      disc(g, "#53995a", x, y, 5, 2);
      box(g, "#174a68", x + 1, y - 1, 4);
      disc(g, "#f3a0b8", x - 1, y - 2, 2, 1);
    }
    // Trees
    for (const [x, y, s, c] of [
      [20, 88, 22, LEAF],
      [222, 84, 21, TEAL],
    ] as const) {
      box(g, "#3c2618", x - 3, y - 20, 6, 24);
      box(g, "#7d5230", x - 3, y - 20, 1, 24);
      bush(g, r, x, y - 22, s, c);
      bush(g, r, x + 4, y - 36, s * 0.7, c);
    }
    // Lamp posts
    for (const x of [58, 196]) {
      box(g, "#1a2328", x, 66, 2, 34);
      box(g, "#1a2328", x - 3, 99, 8, 2);
      box(g, "#ffc65c", x - 2, 58, 6, 8);
      box(g, "#fff3c4", x - 1, 60, 3, 4);
      box(g, "#1a2328", x - 3, 56, 8, 2);
      box(g, "#1a2328", x - 2, 66, 6, 1);
    }
    // Flower beds
    const petals = ["#e8628a", "#f3c74e", "#b58ae8", "#f6f0dc", "#f08a5a"];
    for (let i = 0; i < 18; i++) {
      const x = 4 + i * 5;
      if (x > 76) break;
      sprig(g, x, 109 + (i % 3) * 3, 9 + (i % 4), LEAF, petals[i % 5]);
    }
    for (let i = 0; i < 6; i++)
      sprig(g, 214 + i * 5, 108 + (i % 2) * 3, 10, TEAL, petals[(i + 2) % 5]);
    fern(g, 6, 136, 20, LEAF);
    fern(g, 236, 137, 20, TEAL);
    bush(g, r, 96, 137, 9, TEAL, "#f6f0dc");
  },
};
export const SCENE_ART: readonly SceneArt[] = [greenhouse, lab, archive, bazaar, garden];

/** Darkness with a dithered pool of light around the lantern. */
export function drawDark(
  g: Ctx,
  art: SceneArt,
  x: number,
  y: number,
  flicker: number,
  buffer: ImageData,
) {
  const d = buffer.data,
    radius = 52 + flicker;
  for (let j = 0, i = 0; j < SCENE_H; j++)
    for (let k = 0; k < SCENE_W; k++, i += 4) {
      let light = 1.25 - Math.hypot(k - x, j - y) / radius;
      for (const [lx, ly, lr] of art.lights)
        light = Math.max(light, 0.62 - Math.hypot(k - lx, (j - ly) * 1.1) / (lr * 1.6));
      const level = Math.max(0, Math.min(4, Math.floor((1 - light) * 4 + bayer(k, j))));
      d[i] = 8;
      d[i + 1] = 16;
      d[i + 2] = 34;
      d[i + 3] = [0, 50, 100, 142, 172][level] as number;
    }
  g.putImageData(buffer, 0, 0);
}

/* ---------- Sprites ---------- */
const INK = "#1c1424";
const PAL: Record<string, string> = {
  k: INK,
  w: "#fff8de",
  c: "#efe2bd",
  t: "#cdb98a",
  b: "#7d5230",
  B: "#4b2d1a",
  o: "#c08a45",
  y: "#ffc65c",
  Y: "#fff0a8",
  g: "#38894f",
  G: "#7cc466",
  d: "#1f5a3c",
  r: "#d8576b",
  R: "#8d3340",
  s: "#8fc0c4",
  S: "#dff6f0",
  n: "#5d8a94",
  p: "#b58ae8",
  h: "#a9764a",
  H: "#e8c79a",
};
const SPRITES = {
  leaf: [
    "..........kk",
    "........kkGk",
    "......kkGGgk",
    ".....kGGGwgk",
    "....kGGGwggk",
    "...kGGgwggk.",
    "...kGgwgggk.",
    "..kGgwgggk..",
    "..kgwgggk...",
    "..kwggkk....",
    ".kwkkk......",
    "kbk.........",
  ],
  note: [
    ".kkkkkkkk...",
    ".kwwwwwwkk..",
    ".kwtttwwckk.",
    ".kwwwwwwccck",
    ".kwttttttwck",
    ".kwwwwwwwwck",
    ".kwtttttwwck",
    ".kwwwwwwwwck",
    ".kwttttwrrck",
    ".kwwwwwwrrck",
    ".kccccccccck",
    ".kkkkkkkkkkk",
  ],
  watch: [
    "....kkkk....",
    "....kook....",
    "...kkkkkk...",
    "..koyyyyok..",
    ".koywwwwyok.",
    ".kywwkwwwyk.",
    ".kywwkwwwyk.",
    ".kywwkkkwyk.",
    ".koywwwwyok.",
    "..koyyyyok..",
    "...kkkkkk...",
    "............",
  ],
  lens: [
    "...kkkkk....",
    "..koyyyok...",
    ".kosSSssok..",
    ".kySSsssyk..",
    ".kySssssyk..",
    ".kyssssSyk..",
    ".kosssSsok..",
    "..koyyyokk..",
    "...kkkkkbbk.",
    "........kbbk",
    ".........kbk",
    "..........k.",
  ],
  hat: [
    "............",
    "............",
    "...kkkkkk...",
    "..khhhhhhk..",
    "..khHHhhbk..",
    "..khHhhhbk..",
    "..kRRRRRRk..",
    "..krrrrrRk..",
    ".kkhhhhhbkk.",
    "khHhhhhhhhbk",
    ".kkbbbbbbkk.",
    "...kkkkkk...",
  ],
  alibi: [
    "......y.....",
    ".....yYy....",
    ".....yYy....",
    "......o.....",
    "....kwwck...",
    "....kwwck...",
    "....kwcck...",
    "....kwwck...",
    ".kkkkwwckkk.",
    ".kooookooyk.",
    "..kooooook..",
    "...kkkkkk...",
  ],
  coin: [
    "...kkkkkk...",
    "..kyyyyyok..",
    ".kyYYyyyyok.",
    "kyYyygyyyyok",
    "kyYygGgyyyok",
    "kyyygGGgyyok",
    "kyyyygGgyyok",
    "kyyyyygyyyok",
    "kyyyyyyyyook",
    ".kyyyyyyook.",
    "..kooooook..",
    "...kkkkkk...",
  ],
  lock: [
    "....kkkk....",
    "...knnnnk...",
    "..knk..knk..",
    "..knk..knk..",
    ".kkkkkkkkkk.",
    ".koyyyyyyok.",
    ".kyyykkyyok.",
    ".kyyykkyyok.",
    ".kyyyykyyok.",
    ".kyyyyyyyok.",
    ".koooooooook",
    ".kkkkkkkkkk.",
  ],
  flame: [
    ".....k......",
    "....krk.....",
    "....krrk....",
    "...krrrk.k..",
    "..krryrrkrk.",
    "..kryyrrrrk.",
    ".krryyyrrrrk",
    ".kryyYyyrrrk",
    ".kryYYYyyrrk",
    "..kryYYyyrk.",
    "...kryyyrk..",
    "....kkkkk...",
  ],
  star: [
    ".....kk.....",
    ".....kk.....",
    "....kyyk....",
    "....kyyk....",
    "kkkkyYyykkkk",
    "kyyyYYyyyyok",
    ".kyyYyyyyok.",
    "..kyyyyyok..",
    "..kyyyyyok..",
    ".kyyykkyyok.",
    ".kykk..kkok.",
    ".kk......kk.",
  ],
  hedgehog: [
    "......................",
    ".......kkkkkkk........",
    "......khhhhhhhk.......",
    "......khHhhhhbk.......",
    "......kRrrrrrRk.......",
    "...kkkhhhhhhhhhkkk....",
    "...kkkkkkkkkkkkkkk....",
    "..k.kbBbkHHHHHHk......",
    ".kbkbBbBkHHHHHHHk.....",
    "..kbBbBbkHkHHHkHHk....",
    ".kbBbBbBkHkHHHkHHHkk..",
    "kbbBbBbBkHHHHHHHHHkkk.",
    ".kbBbBbBkrHHHHHrHHHkk.",
    "kbBbBbBbbkHHHkkHHkkk..",
    ".kbbBbBbBbkHHHHkkk....",
    "..kbBbBbBkccccck......",
    ".kbBbBbBkcccccck......",
    "..kkbBbBkcccccHk......",
    "....kkbbbkccccck......",
    "......kkkkkkkkkk......",
    ".......kHk..kHk.......",
    ".......kkk..kkk.......",
  ],
} as const;
export type SpriteName = keyof typeof SPRITES;
export const spriteSize = (n: SpriteName) => [SPRITES[n][0].length, SPRITES[n].length] as const;
export function drawSprite(g: Ctx, name: SpriteName, x = 0, y = 0) {
  SPRITES[name].forEach((row, j) =>
    [...row].forEach((ch, i) => {
      const c = PAL[ch];
      if (c) box(g, c, x + i, y + j);
    }),
  );
}

/* ---------- Portraits ---------- */
export const FACE = 48;
const SKIN = [
  ["#f3cfa6", "#d9a67c", "#fbe3c4"],
  ["#e0ac7a", "#bb8253", "#f0c79c"],
  ["#b87d50", "#8f5a36", "#d19a6a"],
  ["#855337", "#603823", "#a36c4a"],
] as const;
/** Black, brown, grey, red, blond: same order as the hair names in copy.ts. */
const HAIR = [
  ["#2b2433", "#463c52"],
  ["#5b3522", "#855236"],
  ["#a9a9b0", "#d5d5da"],
  ["#a8431f", "#d86a33"],
  ["#d9a23c", "#f5cf6d"],
] as const;
/** Green, red, blue, yellow, purple. */
const COAT = [
  ["#2f7a52", "#1f5539", "#57a874"],
  ["#b23a48", "#7d2634", "#d9626c"],
  ["#33619a", "#22436f", "#5c8cc6"],
  ["#d79b2b", "#a06d18", "#f3c25a"],
  ["#77509f", "#523472", "#a07cc8"],
] as const;
const BACKS = ["#27474e", "#3a3f5c", "#4a3f3a", "#2f4a3c", "#4d3a50"];

export function drawFace(out: Ctx, l: Look, opts: { blink?: boolean; backdrop?: boolean } = {}) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = FACE;
  const g = canvas.getContext("2d");
  if (!g) return;
  const [skin, shade, glow] = SKIN[l.skin] as (typeof SKIN)[number];
  const [hair, shine] = HAIR[l.hair] as (typeof HAIR)[number];
  const [coat, coatDark, coatLight] = COAT[l.coat] as (typeof COAT)[number];
  const long = l.style === 1 || l.style === 4;
  // Hair behind the head
  if (long) {
    disc(g, hair, 24, 22, 13, 13);
    box(g, hair, 11, 22, 27, l.style === 1 ? 18 : 11);
  }
  if (l.style === 5 && !l.hat) {
    disc(g, hair, 24, 5, 5, 4);
    box(g, shine, 22, 3, 3);
  }
  // Shoulders and coat
  for (let j = 0; j < 11; j++) {
    const w = Math.min(20, 9 + j * 2.4);
    box(g, coat, 24 - w, 37 + j, w * 2 + 1);
    box(g, coatDark, 24 + w - 4, 37 + j, 4);
    box(g, coatLight, 24 - w, 37 + j, 2);
  }
  box(g, shade, 20, 32, 9, 8);
  box(g, skin, 20, 32, 6, 7);
  for (let k = 0; k < 6; k++) {
    box(g, "#f5ecd4", 19 + k, 38 + k, 11 - k * 2 > 0 ? 11 - k * 2 : 1);
  }
  for (let k = 0; k < 8; k++) {
    box(g, coatDark, 16 + k, 37 + k, 3);
    box(g, coatDark, 30 - k, 37 + k, 3);
  }
  box(g, "#f3d27a", 24, 46);
  box(g, "#f3d27a", 24, 43);
  if (l.scarf) {
    box(g, "#e9e1cb", 16, 36, 17, 5);
    box(g, "#c0463f", 16, 38, 17, 1);
    box(g, "#bdb294", 16, 40, 17, 1);
    box(g, "#e9e1cb", 27, 40, 5, 7);
    box(g, "#c0463f", 27, 43, 5, 1);
    box(g, "#bdb294", 31, 40, 1, 7);
  }
  // Head
  disc(g, shade, 13, 23, 2, 3);
  disc(g, shade, 35, 23, 2, 3);
  box(g, skin, 12, 22, 2, 3);
  disc(g, skin, 24, 21, 10, 12);
  disc(g, skin, 24, 26, 8, 8);
  for (let j = 12; j < 33; j++) {
    const w = j < 24 ? 10 : Math.round(10 - (j - 24) * 0.55);
    box(g, shade, 24 + w - 1, j, 2);
  }
  box(g, glow, 17, 25, 3, 2);
  box(g, "#e58a78", 17, 27, 3);
  box(g, "#e58a78", 29, 27, 3);
  if (l.beard) {
    for (let j = 0; j < 9; j++) {
      const w = j < 3 ? 9 : 9 - (j - 3);
      box(g, hair, 24 - w, 27 + j, w * 2 + 1);
    }
    box(g, skin, 20, 26, 9, 2);
    box(g, shine, 19, 31, 2);
    box(g, shine, 26, 33, 2);
  }
  // Features
  const eye = ["#3b2a20", "#2f6a4d", "#2f5d8a"][l.eyes] as string;
  for (const x of [18, 27]) {
    box(g, l.hair === 2 ? "#8c8c94" : hair, x, 18, 4); // brows
    if (opts.blink) box(g, shade, x, 23, 4);
    else {
      box(g, "#fffaf0", x, 21, 4, 3);
      box(g, eye, x + 1, 21, 2, 3);
      box(g, INK, x + 1, 22, 2);
      box(g, "#ffffff", x + 1, 21);
      box(g, INK, x, 20, 4);
    }
  }
  box(g, shade, 24, 22, 1, 5);
  box(g, shade, 23, 27, 3);
  box(g, glow, 23, 24, 1, 2);
  box(g, "#a3453f", 21, 30, 7);
  box(g, "#c86a5c", 22, 31, 5);
  if (l.glasses)
    for (const x of [16, 26]) {
      box(g, INK, x, 19, 7);
      box(g, INK, x, 25, 7);
      box(g, INK, x, 19, 1, 7);
      box(g, INK, x + 6, 19, 1, 7);
      box(g, "rgba(200,240,255,.28)", x + 1, 20, 5, 5);
      box(g, "#ffffff", x + 1, 20, 1, 2);
    }
  if (l.glasses) {
    box(g, INK, 23, 21, 3);
    box(g, INK, 13, 21, 3);
    box(g, INK, 33, 21, 2);
  }
  // Hair in front
  if (l.style === 0) {
    disc(g, hair, 24, 12, 11, 6);
    box(g, hair, 13, 12, 3, 9);
    box(g, hair, 33, 12, 3, 9);
    for (let k = 0; k < 9; k++) box(g, hair, 15 + k * 2, 15, 2, 1 + ((k * 7) % 4));
  }
  if (l.style === 1) {
    disc(g, hair, 24, 12, 12, 6);
    box(g, hair, 12, 13, 4, 24);
    box(g, hair, 33, 13, 4, 24);
    for (let k = 0; k < 10; k++) box(g, hair, 15 + k, 15, 1, 5 - k / 2);
  }
  if (l.style === 2) {
    for (let i = 0; i < 11; i++) {
      const t = Math.PI + (i / 10) * Math.PI;
      disc(g, i % 3 ? hair : shine, 24 + Math.cos(t) * 10, 15 + Math.sin(t) * 7, 4);
    }
  }
  if (l.style === 3) {
    disc(g, hair, 24, 11, 11, 5);
    box(g, hair, 13, 11, 2, 8);
    box(g, hair, 34, 11, 2, 8);
    for (let k = 0; k < 14; k++) box(g, hair, 14 + k, 14 - k * 0.3, 1, 4);
  }
  if (l.style === 4) {
    disc(g, hair, 24, 12, 13, 7);
    box(g, hair, 11, 13, 5, 20);
    box(g, hair, 33, 13, 5, 20);
    box(g, hair, 15, 15, 19, 3);
  }
  if (l.style === 5) {
    disc(g, hair, 24, 11, 11, 5);
    box(g, hair, 13, 11, 3, 6);
    box(g, hair, 33, 11, 3, 6);
    box(g, hair, 16, 13, 16, 2);
  }
  if (!l.hat && l.style !== 2) {
    box(g, shine, 17, 9, 6);
    box(g, shine, 15, 10, 3);
    if (long) box(g, shine, 13, 18, 1, 9);
  }
  if (l.hat) {
    disc(g, "#6a5038", 24, 7, 10, 7);
    box(g, "#6a5038", 14, 7, 21, 6);
    box(g, "#8d6d4c", 16, 3, 6, 2);
    box(g, "#3b2a20", 14, 10, 21, 3);
    box(g, "#6a5038", 8, 13, 33, 3);
    box(g, "#8d6d4c", 8, 13, 31, 1);
    box(g, "#4b3727", 10, 16, 29, 1);
  }
  // Dark outline around the whole figure
  const src = g.getImageData(0, 0, FACE, FACE).data;
  const solid = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < FACE && y < FACE && (src[(y * FACE + x) * 4 + 3] as number) > 100;
  if (opts.backdrop !== false) {
    dither(out, [BACKS[(l.skin + l.style) % 5] as string, "#16252b"], 0, 0, FACE, FACE);
    for (let y = 8; y < FACE; y += 10) box(out, "rgba(255,255,255,.07)", 0, y, FACE);
  }
  for (let y = 0; y < FACE; y++)
    for (let x = 0; x < FACE; x++)
      if (
        !solid(x, y) &&
        (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))
      )
        box(out, INK, x, y);
  out.drawImage(canvas, 0, 0);
}

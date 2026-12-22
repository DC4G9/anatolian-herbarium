import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { Look } from "@/lib/dedektif/engine";
import { drawFace, drawSprite, FACE, spriteSize, type SpriteName } from "@/lib/dedektif/pixel";
import { T, type Key } from "@/lib/dedektif/copy";
import type { L3 } from "@/lib/dedektif/species";

export type Tone = "find" | "good" | "bad" | "click" | "win" | "lose";
type Ui = {
  i: number;
  t: (k: Key, v?: Record<string, string | number>) => string;
  l: (x: L3) => string;
  play: (tone: Tone) => void;
};
export const makeText = (i: number) => ({
  i,
  t: (k: Key, v: Record<string, string | number> = {}) =>
    Object.entries(v).reduce<string>(
      (s, [n, x]) => s.replace(`{${n}}`, String(x)),
      T[k][i] as string,
    ),
  l: (x: L3) => x[i] as string,
});
export const UiContext = createContext<Ui>({ ...makeText(0), play: () => {} });
export const useUi = () => useContext(UiContext);

let audio: AudioContext | undefined;
const TUNES: Record<Tone, [notes: number[], type: OscillatorType, gap: number]> = {
  click: [[520], "square", 0.05],
  find: [[660, 880, 1175], "square", 0.07],
  good: [[587, 784], "square", 0.09],
  bad: [[220, 175], "square", 0.12],
  win: [[523, 659, 784, 1047, 784, 1047], "square", 0.11],
  lose: [[392, 330, 262, 196], "triangle", 0.18],
};
export function playTone(tone: Tone) {
  try {
    audio ??= new AudioContext();
    void audio.resume();
    const [notes, type, gap] = TUNES[tone],
      ctx = audio;
    notes.forEach((f, n) => {
      const o = ctx.createOscillator(),
        v = ctx.createGain(),
        at = ctx.currentTime + n * gap;
      o.type = type;
      o.frequency.value = f;
      v.gain.setValueAtTime(type === "triangle" ? 0.12 : 0.035, at);
      v.gain.exponentialRampToValueAtTime(0.001, at + gap * 1.5);
      o.connect(v).connect(ctx.destination);
      o.start(at);
      o.stop(at + gap * 1.6);
    });
  } catch {
    /* sound is optional */
  }
}

export function Sprite({
  name,
  size = 2,
  className = "",
}: {
  name: SpriteName;
  size?: number;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [w, h] = spriteSize(name);
  useEffect(() => {
    const g = ref.current?.getContext("2d");
    if (g) {
      g.clearRect(0, 0, w, h);
      drawSprite(g, name);
    }
  }, [name, w, h]);
  return (
    <canvas
      ref={ref}
      width={w}
      height={h}
      className={`bd-px ${className}`}
      style={{ width: w * size, height: h * size }}
      aria-hidden="true"
    />
  );
}

export function Face({ look, className = "" }: { look: Look; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current?.getContext("2d");
    if (!g) return;
    drawFace(g, look);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const blink = (closed: boolean) => {
      drawFace(g, look, { blink: closed });
      timer = window.setTimeout(() => blink(!closed), closed ? 130 : 2200 + Math.random() * 3600);
    };
    timer = window.setTimeout(() => blink(true), 800 + Math.random() * 3000);
    return () => clearTimeout(timer);
  }, [look]);
  return (
    <canvas
      ref={ref}
      width={FACE}
      height={FACE}
      className={`bd-px bd-face ${className}`}
      aria-hidden="true"
    />
  );
}

export function Guide({ children }: { children: ReactNode }) {
  return (
    <div className="bd-guide">
      <Sprite name="hedgehog" size={3} />
      <p>{children}</p>
    </div>
  );
}

/** Native dialog: focus stays inside and Escape closes it. */
export function Dialog({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const { t } = useUi();
  const [id] = useState(() => `bd-${Math.random().toString(36).slice(2)}`);
  useEffect(() => {
    const d = ref.current;
    d?.showModal();
    return () => d?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="bd-dialog"
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bd-dialog-in">
        <h2 id={id}>{title}</h2>
        {children}
        <button type="button" className="bd-btn alt" onClick={onClose}>
          {t("close")}
        </button>
      </div>
    </dialog>
  );
}

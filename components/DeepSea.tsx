"use client";

import { useEffect, useRef } from "react";
import { DeepSea as Sea, hash, isSolid, NARROW, TINT, type Grid } from "@/lib/deepSea";

/** Character cells in CSS pixels: the animals', and the diver's smaller ones. */
const COARSE: [number, number] = [8, 12];
const FINE: [number, number] = [5, 8];
/** A phone's animals are smaller, so their cells are too, or they fall apart into blocks. */
const COARSE_NARROW: [number, number] = [6, 9];
const FINE_NARROW: [number, number] = [4, 6];
const FRAME = 1000 / 30;
const LEVELS = 14;
/** Dark to light. */
const SOLID = " .:itsSX%8@";
const GLOW = " .:-=otsSX%8#";
const GLYPHS = [...new Set(SOLID + GLOW)].join("");
type RGB = readonly [number, number, number];
/** A cell's colours: the tile under the letter (null for none) and the letter. */
type Ink = (tint: number, style: Style, light: number) => readonly [tile: string | null, letter: string];
interface Water {
  /** What the animals swim in front of. */
  ground: string;
  /** A faint weave of the cells, as on paper; null for plain water. */
  weave: string | null;
  ink: Ink;
  /** A few scales catch another colour. */
  glints: readonly string[];
}
const rgb = (c: RGB, k = 1) => `rgb(${c.map((v) => Math.round(Math.min(255, v * k))).join(" ")})`;
const blend = (a: RGB, b: RGB, k: number) => rgb([0, 1, 2].map((i) => a[i]! + (b[i]! - a[i]!) * k) as unknown as RGB);

/** On black, light is what a cell gives back. */
const GLOWING: Record<number, RGB> = {
  [TINT.slate]: [206, 218, 240],
  [TINT.warm]: [232, 224, 214],
  [TINT.sand]: [234, 220, 184],
  [TINT.teal]: [176, 236, 228],
  [TINT.violet]: [198, 190, 252],
  [TINT.abyss]: [128, 190, 206],
  [TINT.diver]: [158, 222, 212],
  [TINT.drift]: [186, 204, 212],
};
const NIGHT: Water = {
  ground: "#000",
  weave: null,
  ink: (tint, style, k) => {
    const c = GLOWING[tint]!;
    if (style === LETTER) return [tint === TINT.drift ? null : rgb(c, k * 0.13), rgb(c, 0.1 + k * 0.95)];
    return [rgb(c, k * 0.86), style === HOT ? "#fff" : k < 0.3 ? rgb(c, k * 1.5) : rgb(c, k * 0.2)];
  },
  glints: ["rgb(196 92 104 / 0.42)", "rgb(96 184 142 / 0.4)", "rgb(112 104 226 / 0.45)", "rgb(222 196 96 / 0.4)"],
};

/** On paper the sharks are stamped from shade to lit; the rest is written, the brighter the darker. */
const PAPER: RGB = [245, 246, 246];
const STAMPED: Record<number, readonly [shade: RGB, lit: RGB]> = {
  [TINT.slate]: [[86, 95, 120], [170, 179, 203]],
  [TINT.warm]: [[102, 96, 91], [182, 176, 170]],
  [TINT.sand]: [[120, 102, 74], [196, 179, 146]],
};
const WRITTEN: Record<number, RGB> = {
  [TINT.teal]: [58, 134, 134],
  [TINT.violet]: [104, 94, 178],
  [TINT.abyss]: [104, 146, 168],
  [TINT.diver]: [36, 104, 116],
  [TINT.drift]: [116, 132, 146],
};
const DAY: Water = {
  ground: rgb(PAPER),
  weave: "rgb(90 110 130 / 0.045)",
  ink: (tint, style, k) => {
    const stamped = STAMPED[tint];
    if (stamped) return style === HOT ? [rgb(stamped[0], 0.62), "#fff"] : [blend(...stamped, k), blend(stamped[1], [255, 255, 255], 0.45 + k * 0.45)];
    const c = WRITTEN[tint]!;
    if (style === LETTER) return [tint === TINT.drift ? null : blend(PAPER, c, k * 0.09), blend(PAPER, c, 0.14 + k * 0.86)];
    return [blend(PAPER, c, k * 0.8), "#fff"];
  },
  glints: ["rgb(214 92 104 / 0.5)", "rgb(70 168 122 / 0.5)", "rgb(100 92 214 / 0.5)", "rgb(52 160 168 / 0.5)"],
};

type Style = 0 | 1 | 2;
const TILE: Style = 0;
const LETTER: Style = 1;
const HOT: Style = 2;

/** Every character in every tint and brightness, drawn once. */
function makeAtlas(cw: number, ch: number, font: string, ink: Ink) {
  const tints = Object.keys(GLOWING).map(Number);
  const canvas = document.createElement("canvas");
  canvas.width = cw * GLYPHS.length * LEVELS;
  canvas.height = ch * tints.length * 3;
  const g = canvas.getContext("2d")!;
  g.font = `600 ${Math.round(ch * 0.8)}px ${font}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  tints.forEach((tint, row) => {
    for (const style of [TILE, LETTER, HOT]) {
      for (let level = 0; level < LEVELS; level++) {
        const [tile, letter] = ink(tint, style, (level + 1) / LEVELS);
        for (let n = 0; n < GLYPHS.length; n++) {
          const x = (level * GLYPHS.length + n) * cw;
          const y = (row * 3 + style) * ch;
          if (tile) {
            g.fillStyle = tile;
            g.fillRect(x, y, cw - 1, ch - 1);
          }
          g.fillStyle = letter;
          g.fillText(GLYPHS[n]!, x + (cw - 1) / 2, y + ch / 2 + ch * 0.03);
        }
      }
    }
  });
  const index = new Map([...GLYPHS].map((s, n) => [s, n]));
  return (to: CanvasRenderingContext2D, x: number, y: number, tint: number, style: Style, light: number, glyph: string) => {
    const level = Math.max(0, Math.min(LEVELS - 1, Math.floor(light * LEVELS)));
    to.drawImage(canvas, (level * GLYPHS.length + (index.get(glyph) ?? 0)) * cw, (tints.indexOf(tint) * 3 + style) * ch, cw, ch, x, y, cw, ch);
  };
}

/** The empty water, drawn once. */
function makeGround(width: number, height: number, cw: number, ch: number, { ground, weave }: Water) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const g = canvas.getContext("2d", { alpha: false })!;
  g.fillStyle = ground;
  g.fillRect(0, 0, width, height);
  if (weave) {
    g.fillStyle = weave;
    for (let x = cw - 1; x < width; x += cw) g.fillRect(x, 0, 1, height);
    for (let y = ch - 1; y < height; y += ch) g.fillRect(0, y, width, 1);
  }
  return canvas;
}

type Stamp = ReturnType<typeof makeAtlas>;

function paint(to: CanvasRenderingContext2D, g: Grid, cw: number, ch: number, stamp: Stamp, tick: number, glints: readonly string[]) {
  for (let r = 0; r < g.rows; r++) {
    for (let q = 0; q < g.cols; q++) {
      const i = r * g.cols + q;
      const tint = g.tint[i]!;
      if (!tint) continue;
      const light = g.lum[i]!;
      const x = q * cw;
      const y = r * ch;
      const mark = g.mark[i]!;
      if (mark) {
        stamp(to, x, y, tint, LETTER, light, String.fromCharCode(mark));
        continue;
      }
      // Each cell changes its letter now and then, never all at once.
      const roll = hash(i, Math.floor(tick / 9 + hash(i, 5) * 7));
      const ramp = isSolid(tint) ? SOLID : GLOW;
      const glyph = ramp[Math.max(1, Math.min(ramp.length - 1, Math.round(light * (ramp.length - 1) + (roll - 0.5) * 3)))]!;
      if (isSolid(tint)) {
        stamp(to, x, y, tint, roll > 0.965 && light > 0.35 ? HOT : TILE, light, glyph);
        if (roll < 0.022) {
          to.fillStyle = glints[Math.floor(roll * 1e5) % glints.length]!;
          to.fillRect(x, y, cw - 1, ch - 1);
        }
      } else {
        stamp(to, x, y, tint, light > 0.8 && roll > 0.4 ? TILE : LETTER, light, glyph);
      }
    }
  }
}

/** The sea as it was last seen: another page, or the other water, carries on from it. */
let left: Sea | null = null;

/** The backdrop of the two seas: one canvas behind the cards, still under reduced motion and while hidden. */
export default function DeepSea({ light }: { light: boolean }) {
  const water = light ? DAY : NIGHT;
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const to = canvas?.getContext("2d", { alpha: false });
    if (!canvas || !to) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let sea: Sea | null = null;
    let draw = () => {};
    let frame = 0;
    let last = 0;
    let tick = 0;

    const build = () => {
      const { clientWidth: w, clientHeight: h } = canvas;
      if (!w || !h) return;
      const narrow = w < NARROW;
      // A phone's three pixels are drawn as three: two of them stretched to three blur every letter.
      const dpr = Math.min(window.devicePixelRatio || 1, narrow ? 3.5 : 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      // Whole device pixels per cell, or the gaps between tiles beat.
      const px = (v: number) => Math.max(2, Math.round(v * dpr));
      const [cw, ch, fw, fh] = [...(narrow ? COARSE_NARROW : COARSE), ...(narrow ? FINE_NARROW : FINE)].map(px) as [number, number, number, number];
      const font = getComputedStyle(canvas).fontFamily;
      const coarse = makeAtlas(cw, ch, font, water.ink);
      const fine = makeAtlas(fw, fh, font, water.ink);
      const ground = makeGround(canvas.width, canvas.height, cw, ch, water);
      sea = new Sea(w, h, { coarse: [cw / dpr, ch / dpr], fine: [fw / dpr, fh / dpr] });
      if (left) sea.resume(left);
      const now = (left = sea);
      draw = () => {
        now.render();
        to.drawImage(ground, 0, 0);
        paint(to, now.coarse, cw, ch, coarse, tick, water.glints);
        paint(to, now.fine, fw, fh, fine, tick, water.glints);
      };
      draw();
    };

    const loop = (t: number) => {
      frame = requestAnimationFrame(loop);
      const dt = t - last;
      if (dt < FRAME - 4) return;
      last = t;
      tick++;
      sea?.step(Math.min(dt, 100) / 1000);
      draw();
    };
    const run = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      if (still.matches || document.hidden) return;
      last = performance.now();
      frame = requestAnimationFrame(loop);
    };
    const touch = (e: PointerEvent) => {
      if (still.matches || !(e.target instanceof Element)) return;
      if (e.target.closest(".topbar, .sheet-section, .plate, .result-dock, .reset-toast, .ui-dmc, a, button")) return;
      sea?.touch(e.clientX, e.clientY);
    };

    let alive = true;
    const size = new ResizeObserver(() => {
      if (!sea || sea.width !== canvas.clientWidth || sea.height !== canvas.clientHeight) build();
    });
    const start = () => {
      if (!alive) return;
      // Only the first sea fades in; one that carries on is simply there.
      if (left) canvas.style.transition = "none";
      // Drawn before it is shown, not at the observer's first call.
      build();
      size.observe(canvas);
      canvas.dataset.ready = "";
      run();
    };
    // The letters are drawn once, so their face has to be there first; once it is, no empty frame.
    const face = `600 12px ${getComputedStyle(canvas).fontFamily}`;
    if (document.fonts.check(face, GLYPHS)) start();
    else document.fonts.load(face, GLYPHS).catch(() => []).then(start);
    // A graphics reset (waking up, another screen) blanks the drawn letters too: without this the sea stays black.
    canvas.addEventListener("contextrestored", build);
    still.addEventListener("change", run);
    document.addEventListener("visibilitychange", run);
    window.addEventListener("pointerdown", touch, { passive: true });
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      size.disconnect();
      canvas.removeEventListener("contextrestored", build);
      still.removeEventListener("change", run);
      document.removeEventListener("visibilitychange", run);
      window.removeEventListener("pointerdown", touch);
    };
  }, [water]);

  return <canvas ref={ref} className="deep-sea" aria-hidden />;
}

"use client";

import { useEffect, useRef } from "react";
import { DeepSea as Sea, hash, isSolid, TINT, type Grid } from "@/lib/deepSea";

/** Character cells in CSS pixels: the animals', and the diver's smaller ones. */
const COARSE: [number, number] = [8, 12];
const FINE: [number, number] = [5, 8];
const FRAME = 1000 / 30;
const LEVELS = 14;
/** Dark to light. */
const SOLID = " .:itsSX%8@";
const GLOW = " .:-=otsSX%8#";
const GLYPHS = [...new Set(SOLID + GLOW)].join("");
/** Colour at full light, by tint. */
const COLOUR: Record<number, readonly [number, number, number]> = {
  [TINT.slate]: [206, 218, 240],
  [TINT.warm]: [232, 224, 214],
  [TINT.sand]: [234, 220, 184],
  [TINT.teal]: [176, 236, 228],
  [TINT.violet]: [198, 190, 252],
  [TINT.abyss]: [128, 190, 206],
  [TINT.diver]: [158, 222, 212],
  [TINT.drift]: [186, 204, 212],
};
/** A few scales catch another colour. */
const GLINTS = ["rgb(196 92 104 / 0.42)", "rgb(96 184 142 / 0.4)", "rgb(112 104 226 / 0.45)", "rgb(222 196 96 / 0.4)"];

type Style = 0 | 1 | 2;
const TILE: Style = 0;
const LETTER: Style = 1;
const HOT: Style = 2;

/** Every character in every tint and brightness, drawn once. */
function makeAtlas(cw: number, ch: number, font: string) {
  const tints = Object.keys(COLOUR).map(Number);
  const canvas = document.createElement("canvas");
  canvas.width = cw * GLYPHS.length * LEVELS;
  canvas.height = ch * tints.length * 3;
  const g = canvas.getContext("2d")!;
  g.font = `600 ${Math.round(ch * 0.8)}px ${font}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  const ink = (c: readonly number[], k: number) => `rgb(${c.map((v) => Math.round(Math.min(255, v * k))).join(" ")})`;
  tints.forEach((tint, row) => {
    const c = COLOUR[tint]!;
    for (const style of [TILE, LETTER, HOT]) {
      for (let level = 0; level < LEVELS; level++) {
        const k = (level + 1) / LEVELS;
        for (let n = 0; n < GLYPHS.length; n++) {
          const x = (level * GLYPHS.length + n) * cw;
          const y = (row * 3 + style) * ch;
          if (style === LETTER) {
            if (tint !== TINT.drift) {
              g.fillStyle = ink(c, k * 0.13);
              g.fillRect(x, y, cw - 1, ch - 1);
            }
            g.fillStyle = ink(c, 0.1 + k * 0.95);
          } else {
            g.fillStyle = ink(c, k * 0.86);
            g.fillRect(x, y, cw - 1, ch - 1);
            g.fillStyle = style === HOT ? "#fff" : k < 0.3 ? ink(c, k * 1.5) : ink(c, k * 0.2);
          }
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

type Stamp = ReturnType<typeof makeAtlas>;

function paint(to: CanvasRenderingContext2D, g: Grid, cw: number, ch: number, stamp: Stamp, tick: number) {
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
          to.fillStyle = GLINTS[Math.floor(roll * 1e5) % GLINTS.length]!;
          to.fillRect(x, y, cw - 1, ch - 1);
        }
      } else {
        stamp(to, x, y, tint, light > 0.8 && roll > 0.4 ? TILE : LETTER, light, glyph);
      }
    }
  }
}

/** The pixel look's backdrop: one canvas behind the cards, still under reduced motion and while hidden. */
export default function DeepSea() {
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
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      // Whole device pixels per cell, or the gaps between tiles beat.
      const px = (v: number) => Math.max(2, Math.round(v * dpr));
      const [cw, ch, fw, fh] = [px(COARSE[0]), px(COARSE[1]), px(FINE[0]), px(FINE[1])];
      const font = getComputedStyle(canvas).fontFamily;
      const coarse = makeAtlas(cw, ch, font);
      const fine = makeAtlas(fw, fh, font);
      const before = sea;
      sea = new Sea(w, h, { coarse: [cw / dpr, ch / dpr], fine: [fw / dpr, fh / dpr] });
      if (before) sea.resume(before);
      const now = sea;
      draw = () => {
        now.render();
        to.fillStyle = "#000";
        to.fillRect(0, 0, canvas.width, canvas.height);
        paint(to, now.coarse, cw, ch, coarse, tick);
        paint(to, now.fine, fw, fh, fine, tick);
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
    const size = new ResizeObserver(build);
    // The letters are drawn once, so their face has to be there first.
    document.fonts.load(`600 12px ${getComputedStyle(canvas).fontFamily}`, GLYPHS).catch(() => []).then(() => {
      if (!alive) return;
      size.observe(canvas);
      canvas.dataset.ready = "";
      run();
    });
    still.addEventListener("change", run);
    document.addEventListener("visibilitychange", run);
    window.addEventListener("pointerdown", touch, { passive: true });
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      size.disconnect();
      still.removeEventListener("change", run);
      document.removeEventListener("visibilitychange", run);
      window.removeEventListener("pointerdown", touch);
    };
  }, []);

  return <canvas ref={ref} className="deep-sea" aria-hidden />;
}

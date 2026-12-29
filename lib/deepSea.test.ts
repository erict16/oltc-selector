import { describe, expect, it } from "vitest";
import { DeepSea, isSolid, TINT } from "./deepSea";

const cell = { coarse: [8, 12], fine: [5, 8] } as { coarse: [number, number]; fine: [number, number] };
const count = (tints: Uint8Array, ok: (t: number) => boolean) => tints.reduce((n, t) => n + (t && ok(t) ? 1 : 0), 0);

describe("the pixel look's sea", () => {
  it.each([[1920, 1080], [1440, 900], [390, 844]])("always has life in it at %i × %i", (w, h) => {
    const sea = new DeepSea(w, h, cell);
    let bare = 0;
    for (let s = 0; s < 240; s++) {
      for (let k = 0; k < 10; k++) sea.step(0.1);
      sea.render();
      for (const g of [sea.coarse, sea.fine]) {
        expect(g.lum.every((v) => v >= 0 && v <= 1.2)).toBe(true);
      }
      expect(count(sea.coarse.tint, (t) => t >= TINT.teal && t <= TINT.abyss)).toBeGreaterThan(60);
      if (count(sea.coarse.tint, isSolid) < 60) bare++;
    }
    // A shark in sight nearly all the time.
    expect(bare / 240).toBeLessThan(0.05);
  });

  it("a touch sends out a ring that dies away", () => {
    const sea = new DeepSea(1440, 900, cell);
    sea.touch(700, 400);
    sea.step(0.3);
    sea.render();
    expect(sea.ripples).toHaveLength(1);
    for (let k = 0; k < 30; k++) sea.step(0.1);
    expect(sea.ripples).toHaveLength(0);
  });

  it("carries on when the window changes size", () => {
    const a = new DeepSea(1440, 900, cell);
    for (let k = 0; k < 50; k++) a.step(0.1);
    const b = new DeepSea(1000, 700, cell);
    b.resume(a);
    expect(b.time).toBe(a.time);
  });
});

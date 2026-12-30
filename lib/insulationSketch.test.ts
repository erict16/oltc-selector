import { describe, expect, it } from "vitest";
import { DRAWN, sketchLayout } from "@/components/selector/InsulationSketch";
import { applicable } from "@/lib/insulationReview";

const duties = [true, false].flatMap((multi) => [true, false].flatMap((coarse) => [true, false].map((octc) => ({ multi, coarse, octc }))));

describe("the insulation sketch", () => {
  // Single-phase off circuit ran its ground through the winding up to 3.6.3.
  it.each(duties.flatMap((d) => [{ ...d, phone: false }, { ...d, phone: true }]))("keeps winding, output and ground apart: %o", ({ multi, coarse, octc, phone }) => {
    const ids = DRAWN.filter((id) => applicable(id, multi, coarse, octc));
    const g = sketchLayout(ids, phone);
    expect(g.T).toBeGreaterThanOrEqual(14);
    expect(g.first).toBeGreaterThan(0);
    expect(g.top).toBeGreaterThanOrEqual(g.coarse ? g.first + 2 * g.T + 15 : g.first);
    expect(g.out).toBeGreaterThanOrEqual(g.foot + 10);
    // b's line stands between the contacts and the output.
    if (g.two) expect(g.out).toBeGreaterThan(g.foot + (g.turns === 3 ? 20 : 17));
    // Two arrow tips and a bit of line.
    expect(g.floor - g.out).toBeGreaterThanOrEqual(12.9);
    expect(g.H - g.floor).toBe(7);
  });
});

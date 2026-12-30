import { describe, expect, it } from "vitest";
import { SHEETS } from "@/app/styles";
import { DRAWN, SKETCHES, sketchLayout, type SketchSize } from "@/components/selector/InsulationSketch";
import { applicable } from "@/lib/insulationReview";

const duties = [true, false].flatMap((multi) => [true, false].flatMap((coarse) => [true, false].map((octc) => ({ multi, coarse, octc }))));

const SIZES = Object.keys(SKETCHES) as SketchSize[];
/** The least width the column of the names leaves each drawing: at 1024, 390 and 320 px; wide from 1168 px. */
const COLUMN: Record<SketchSize, number> = { wide: 140, mid: 126, phone: 127, slim: 93 };

describe("the insulation sketch", () => {
  // Single-phase off circuit ran its ground through the winding up to 3.6.3.
  it.each(duties.flatMap((d) => SIZES.map((size) => ({ ...d, size }))))("keeps winding, output and ground apart: %o", ({ multi, coarse, octc, size }) => {
    const ids = DRAWN.filter((id) => applicable(id, multi, coarse, octc));
    const g = sketchLayout(ids, size);
    expect(g.T).toBeGreaterThanOrEqual(14);
    expect(g.first).toBeGreaterThan(0);
    expect(g.top).toBeGreaterThanOrEqual(g.coarse ? g.first + 2 * g.T + 15 : g.first);
    expect(g.out).toBeGreaterThanOrEqual(g.foot + 10);
    // b's line stands between the contacts and the output.
    if (g.two) expect(g.out).toBeGreaterThan(g.foot + (g.turns === 3 ? 20 : 17));
    // Two arrow tips and a bit of line.
    expect(g.floor - g.out).toBeGreaterThanOrEqual(12.9);
    expect(g.H - g.floor).toBe(7);
    // It fits its column at its own size, so nothing ever scales it away from the rows.
    expect(g.right).toBeLessThanOrEqual(COLUMN[size]);
    // a1's name has room before c1's line; so has c1's own beside the coarse winding, when it stands inside.
    if (g.coarse) expect(g.far - g.arm).toBeGreaterThanOrEqual(21);
    if (g.c1Inside) expect(g.far - g.B).toBeGreaterThanOrEqual(5.5 + 14 + 1);
    // The arrow on the last contact ends at the arm.
    expect(g.arm - g.B).toBeGreaterThanOrEqual(9.5);
  });

  it("is picked by the sheet, at the widths that set the rows, never by a script", () => {
    const css = SHEETS.form;
    for (const size of SIZES) expect(css).toContain(`.insul-sketch[data-size="${size}"] { display: block; }`);
    const rule = css.match(/\.insul-sketch \{[^}]*\}/)![0];
    expect(rule).toContain("display: none");
    // Height follows width: it can only ever shrink both ways alike.
    expect(rule).toContain("height: auto");
    expect(rule).not.toMatch(/[^-]width: 100%/);
    const row = (block: string) => Number(block.match(/--row: ([\d.]+)rem/)![1]) * 16;
    const phone = css.slice(css.indexOf("@media (max-width: 639px)"));
    expect([SKETCHES.wide.row, SKETCHES.mid.row]).toEqual([row(css), row(css)]);
    expect([SKETCHES.phone.row, SKETCHES.slim.row]).toEqual([row(phone), row(phone)]);
  });
});

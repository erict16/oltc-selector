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
    // A turn is a half circle: as wide as it is high (3.6.5 drew 6.5 by 13 on a narrow phone).
    expect(Math.abs(g.r - g.T / 2)).toBeLessThan(0.01);
    expect(g.first).toBeGreaterThan(0);
    expect(g.top).toBeGreaterThanOrEqual(g.coarse ? g.first + 2 * g.T + 15 : g.first);
    expect(g.out).toBeGreaterThanOrEqual(g.foot + 10);
    // b's line stands between the contacts and the output, its name clear of the contacts; c2's over the winding.
    if (g.two) {
      expect(g.mid("b") - 6.5).toBeGreaterThanOrEqual(g.foot + 4);
      expect(g.out).toBeGreaterThanOrEqual(g.under("b") + 10);
      expect(g.A).toBeLessThan(g.B - g.lead - g.r - 4);
    }
    if (g.two && g.coarse) expect(g.node - 3.3).toBeGreaterThan(g.under("c2") + 3);
    // Each upright runs past its own letter, which is level with the boxes of its row.
    expect(g.mid("a")).toBeGreaterThanOrEqual(g.top);
    expect(g.mid("a")).toBeLessThanOrEqual(g.foot);
    if (ids.includes("a1")) expect(g.top + (g.tap + 0.5) * g.T).toBeCloseTo(g.mid("a1"), 5);
    if (g.coarse) {
      expect(g.mid("c1")).toBeGreaterThan(g.first);
      expect(g.mid("c1")).toBeLessThan(g.top);
    }
    // Two arrow tips and a bit of line.
    expect(g.floor - g.out).toBeGreaterThanOrEqual(12.9);
    // The ground and its hatching stay over the name, whose line is 16 high at the foot of the last box.
    expect(g.floor + 6.5).toBeLessThanOrEqual(g.H + SKETCHES[size].name - 16);
    // It fits its column at its own size, so nothing ever scales it away from the rows.
    expect(g.right).toBeLessThanOrEqual(COLUMN[size]);
    // a1's name has room before c1's line; so has c1's own beside the coarse winding, when it stands inside.
    if (g.coarse && g.two) expect(g.far - g.at1).toBeGreaterThanOrEqual(21);
    // On one phase the arm passes outside a1's name and leaves over its line.
    if (ids.includes("a1") && !g.two) {
      expect(g.arm - g.at1).toBeGreaterThanOrEqual(23);
      expect(g.held).toBeLessThan(g.top + g.tap * g.T);
    }
    if (g.c1Inside) expect(g.far - g.B).toBeGreaterThanOrEqual(5.5 + 14 + 1);
    // The arrow on the contact ends at the arm.
    expect(g.arm - g.B).toBeGreaterThanOrEqual(9.5);
  });

  it("is picked by the sheet, at the widths that set the rows, never by a script", () => {
    const css = SHEETS.form;
    for (const size of SIZES) expect(css).toContain(`.insul-sketch[data-size="${size}"] { display: block; }`);
    const rule = css.match(/\.insul-sketch \{[^}]*\}/)![0];
    expect(rule).toContain("display: none");
    // Its own size at all times: no rule scales it, and on the narrowest screens its column keeps the room it takes.
    expect(rule).toContain("max-width: none");
    expect(css).not.toMatch(/\.insul-sketch[^{]*\{[^}]*[ ;](?:width|height): /);
    expect(css).toContain(`grid-template-columns: minmax(${COLUMN.slim - 16}px, 1fr) var(--letter) minmax(0, 58%); }`);
    // The middle of row k from the head of the first box, as the sketch works it out: the box is 16 less than its row,
    // the figure starts at the head of the first box and ends at the foot of the last, the name in it 16 high.
    const px = (v: string) => (v.endsWith("rem") ? parseFloat(v) * 16 : parseFloat(v));
    const read = (block: string, name: string) => px(block.match(new RegExp(`${name}: ([\\d.]+(?:rem|px))`))![1]!);
    const slim = css.slice(css.indexOf("@media (max-width: 389px)"));
    const small = css.slice(css.indexOf("@media (max-width: 639px)"));
    expect(css).toContain("margin: calc((var(--row) - var(--field)) / 2) -1rem calc((var(--row) - var(--field)) / 2) 0;");
    expect(css).toContain(".insul-name { height: 16px;");
    // It hangs from the head of the first box; the name alone goes to the foot.
    expect(css).toMatch(/\.insul-name \{[^}]*margin-top: auto;/);
    expect(css).not.toMatch(/\.insul-figure \{[^}]*justify-content/);
    const figure = css.match(/\.insul-figure \{[^}]*\}/)![0], slimFigure = slim.match(/\.insul-figure \{[^}]*\}/)![0];
    for (const size of SIZES) {
      const m = SKETCHES[size], sheet = m.row === 60 ? small : css;
      expect(read(sheet, "--row") - read(sheet, "--field"), size).toBe(16);
      expect(m.name, size).toBe(16 + read(size === "slim" ? slimFigure : figure, "gap"));
      expect(sketchLayout(["a", "a1", "b", "earth"], size).mid("b"), size).toBe(read(sheet, "--field") / 2 + 2 * read(sheet, "--row"));
    }
    const row = (block: string) => Number(block.match(/--row: ([\d.]+)rem/)![1]) * 16;
    const phone = css.slice(css.indexOf("@media (max-width: 639px)"));
    expect([SKETCHES.wide.row, SKETCHES.mid.row]).toEqual([row(css), row(css)]);
    expect([SKETCHES.phone.row, SKETCHES.slim.row]).toEqual([row(phone), row(phone)]);
  });
});

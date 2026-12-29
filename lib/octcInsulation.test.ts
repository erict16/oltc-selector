import { describe, expect, it } from "vitest";
import { octcInternalWithstand } from "./catalog";

const cage = (size: "A" | "B" | "D" | "E", contact: string, um = 72.5, currentA = 600) =>
  octcInternalWithstand({ cage: true, size, contact, um, conn: "Y", currentA, roman: "IV" })?.a ?? null;
const drum = (um: number) =>
  octcInternalWithstand({ cage: false, contact: "5x5A", um, conn: "Y", currentA: 600, roman: "IV" })?.a ?? null;

describe("off-circuit across-tap withstand on the result (brochure Table 3)", () => {
  it("follows a cage's size and positions", () => {
    expect(cage("A", "6x5")).toEqual({ pf: 65, li: 158 });
    expect(cage("B", "6x5")).toEqual({ pf: 90, li: 258 });
    expect(cage("D", "12x11")).toEqual({ pf: 50, li: 125 });
    expect(cage("E", "12x11")).toEqual({ pf: 115, li: 280 });
  });
  it("follows a drum's Um", () => {
    expect([12, 40.5, 72.5, 126].map((u) => drum(u)?.li)).toEqual([54, 90, 140, 175]);
  });
  it("gives nothing where the table has no figure", () => {
    for (const um of [40.5, 145, 363]) expect(cage("B", "6x5", um)).toBeNull();
    expect(cage("A", "6x5", 72.5, 1000)).toBeNull();
  });
});

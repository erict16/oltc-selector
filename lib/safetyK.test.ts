import { describe, expect, it } from "vitest";
import { typedDutyA } from "./safetyK";

describe("typedDutyA", () => {
  it("is the typed current on the lowest tap with no factor", () => {
    expect(typedDutyA(145.8, "lowest_tap")).toBe(145.8);
  });

  it("takes 1.2 on rated when no factor is given", () => {
    expect(typedDutyA(100, "rated")).toBeCloseTo(120);
  });

  it("uses a stated factor on either basis", () => {
    expect(typedDutyA(100, "lowest_tap", 1.3)).toBeCloseTo(130);
    expect(typedDutyA(100, "rated", 1)).toBe(100);
  });
});

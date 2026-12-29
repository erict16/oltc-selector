import { describe, expect, it } from "vitest";
import { typedDutyA } from "./safetyK";

describe("typedDutyA", () => {
  it("is the typed current with no factor", () => {
    expect(typedDutyA(145.8)).toBe(145.8);
  });

  it("uses a stated factor", () => {
    expect(typedDutyA(100, 1.3)).toBeCloseTo(130);
    expect(typedDutyA(100, 0)).toBe(100);
  });
});

import { describe, expect, it } from "vitest";
import { modelDiff } from "./modelDiff";

const changed = (m: string, a: string) =>
  modelDiff(m, a)
    .filter((p) => p.changed)
    .map((p) => p.text);

describe("modelDiff", () => {
  it("marks only the current when the family stays", () => {
    expect(changed("VCV-GIII-600Y/72.5-10193W", "VCV-GIII-350Y/72.5-10193W")).toEqual(["600"]);
  });
  it("marks family, current and grade across families", () => {
    expect(changed("VCMIII-500Y/72.5B-10193W", "VCV-GIII-350Y/72.5-10193W")).toEqual(["VCMIII", "500", "B"]);
  });
  it("gives the whole name back, unchanged, with nothing to compare", () => {
    expect(modelDiff("VCMIII-500Y/72.5B-10193W", null)).toEqual([{ text: "VCMIII-500Y/72.5B-10193W", changed: false }]);
  });
  it("keeps every character", () => {
    const m = "SHZVIII-1000Y/72.5B-10193W";
    expect(modelDiff(m, "SHZVIII-600Y/72.5B-10193W").map((p) => p.text).join("")).toBe(m);
  });
});

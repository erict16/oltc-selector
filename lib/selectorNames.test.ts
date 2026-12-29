import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CAGE_SIZES } from "./formState";
import { t } from "./i18n";
import { CAGE_MM } from "./insulationPick";

/** Names as the brochures print them (2026-12-29 Eric: 按样本改). */
describe("selector names", () => {
  it("on load it is a grade, off circuit an outline size", () => {
    expect(t("zh", "selectorGradeShort")).toBe("分接选择器等级");
    expect(t("zh", "cageSize")).toBe("外形尺寸");
    for (const lang of ["zh", "en", "vi", "es", "tr", "id"] as const) {
      expect(t(lang, "cageSize")).not.toBe(t(lang, "selectorGradeShort"));
    }
    expect(CAGE_SIZES.map((g) => CAGE_MM[g])).toEqual([350, 500, 600, 750]);
  });

  it("Chinese notes say 分接选择器等级 in full", () => {
    const files = [
      ...readdirSync("lib").filter((f) => f.endsWith(".ts") && !f.endsWith(".test.ts") && f !== "releaseNotes.ts").map((f) => `lib/${f}`),
      "components/selector/autoFilled.ts",
    ];
    expect(files.filter((f) => /(?<!分接)选择器等级/.test(readFileSync(f, "utf8")))).toEqual([]);
  });
});

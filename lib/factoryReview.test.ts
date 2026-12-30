import { describe, expect, it } from "vitest";
import { typeReviewNote } from "./factoryReview";
import { localizeNote } from "./noteI18n";

describe("factory review of a typed type", () => {
  it.each([
    ["CMDIII-400Y/72.5B-10193W", { stepVoltageV: 3200, throughCurrentA: 380 }, "CMD 400 A 级电压超过 2900 V"],
    ["CMDIII-400Y/72.5B-10193W", { stepVoltageV: 2850, throughCurrentA: 400 }, null],
    ["CMDIII-400Y/72.5B-10193W", { stepVoltageV: 3300, throughCurrentA: 200 }, null],
    ["CM2III-500Y/170D-10193W", { stepVoltageV: 2500, throughCurrentA: 500 }, null],
    ["CM2III-500Y/252D-10193W", undefined, "CM2 用于 252 kV"],
    ["SHZVIII-1000Y/126C-16311W", undefined, "SHZV 1000 A 配 16311W"],
    ["SHZVIII-600Y/126C-18353W", undefined, null],
    ["CZI-500/40.5-17", undefined, "CZ 超过 13 档"],
    ["WSLIV-600Y/72.5-6x5B", undefined, null],
  ] as const)("%s %o", (model, duty, zh) => {
    expect(typeReviewNote(model, duty)?.zh ?? null).toBe(zh && `须厂家技术评审：${zh}。`);
  });
  it("reads in every language", () => {
    const en = typeReviewNote("WSLVII-600D/72.5-10x9B")!.en;
    for (const lang of ["vi", "es", "tr", "id"] as const) expect(localizeNote(en, lang)).not.toMatch(/cage|positions|Factory/);
  });
});

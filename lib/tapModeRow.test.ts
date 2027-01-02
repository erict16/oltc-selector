import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FormPanel } from "../components/selector/FormPanel";
import type { FormActions } from "../components/selector/useFormActions";
import { distanceName } from "../components/selector/insulationText";
import { selectionFor } from "../components/selector/useSelection";
import { editStepPct, INITIAL_FORM, pickKind, pickOctc, pickPm, pickRegulation, pickSingleUnit, type FormState } from "./formState";
import { LANG_OPTIONS, t, type Lang } from "./i18n";
import { distances } from "./insulationReview";

/** The form as the page draws it: each card's rows, top to bottom. A row that is there but closed has its name in brackets. */
function cards(form: FormState, lang: Lang = "zh"): Record<string, string[]> {
  const actions = new Proxy({}, { get: () => () => undefined }) as FormActions;
  const html = renderToStaticMarkup(createElement(FormPanel, {
    lang, form, actions, sel: selectionFor(form, lang), earthRef: { current: null }, fault: null,
  }));
  return Object.fromEntries(html.split("<section ").slice(1).map((s) => [
    /aria-label="([^"]*)"/.exec(s)![1]!,
    [...s.matchAll(/class="row-reveal steps-reveal( is-open)?"|class="form-label">([^<]*)</g)].reduce<{ out: string[]; shut: boolean }>((at, m) => {
      if (m[2] == null) return { ...at, shut: !m[1] };
      return { out: [...at.out, at.shut ? `(${m[2]})` : m[2]], shut: false };
    }, { out: [], shut: false }).out,
  ]));
}
const plate = (f: FormState) => cards(f)["变压器"]!;
const duty = (f: FormState) => cards(f)["工况"]!;
const between = (rows: string[], from: string, to: string) => rows.slice(rows.indexOf(from), rows.indexOf(to) + 1);

const W = INITIAL_FORM;
const linear = (f: FormState) => pickRegulation(f, "linear");

describe("调压方式 stands right above the steps it decides", () => {
  it("on load: after the voltage, then the steps, then 中间位", () => {
    expect(plate(W)).toEqual([
      "有载 / 无载", "类型", "变压器用途", "变压器相数", "变压器容量", "(过载倍数)",
      "调压侧额定电压", "调压方式", "级数 × 每级调压", "(自定义调压级数)", "中间位",
      "调压绕组接法", "开关位置", "(短路阻抗)",
    ]);
  });
  it("leaves six rows in 工况", () => {
    const six = ["选型电流", "电流安全系数", "开关相数", "灭弧方式", "开关结构", "安装方式"];
    expect(duty(W)).toEqual(six);
    expect(duty(linear(W))).toEqual(six);
    expect(duty(pickOctc(W))).toEqual(six.filter((x) => x !== "灭弧方式"));
    expect(duty(pickSingleUnit(W, true))).toEqual(six.filter((x) => x !== "开关相数"));
  });
  it("custom steps open between the two, and hide 中间位", () => {
    expect(between(plate(pickPm(W, "")), "调压方式", "调压绕组接法")).toEqual(["调压方式", "级数 × 每级调压", "自定义调压级数", "调压绕组接法"]);
  });
  it("linear: +/− and the step in the same place, no 中间位", () => {
    expect(between(plate(linear(W)), "调压侧额定电压", "调压绕组接法")).toEqual(["调压侧额定电压", "调压方式", "调压级数", "每级调压", "调压绕组接法"]);
  });
  it("off circuit: 接线方式 in its place", () => {
    expect(between(plate(pickOctc(W)), "调压侧额定电压", "调压绕组接法")).toEqual(["调压侧额定电压", "接线方式", "调压级数", "每级调压", "调压绕组接法"]);
  });
  it("autotransformer: after both voltages", () => {
    const rows = plate(pickKind(W, "auto"));
    expect(rows.slice(rows.indexOf("调压方式") - 2, rows.indexOf("调压方式") + 2)).toEqual(["高压额定电压", "中压额定电压", "调压方式", "级数 × 每级调压"]);
    expect(rows.indexOf("中间位")).toBeLessThan(rows.indexOf("开关位置"));
  });
  it("the step voltage, where it is asked for, comes after 中间位", () => {
    const rows = plate(editStepPct({ ...W, currentMode: "current" }, 0));
    expect(between(rows, "调压方式", "调压绕组接法")).toEqual(["调压方式", "级数 × 每级调压", "(自定义调压级数)", "中间位", "级电压", "调压绕组接法"]);
  });
  it("names each row once, in every language", () => {
    for (const { id } of LANG_OPTIONS) for (const f of [W, linear(W), pickOctc(W)]) {
      const rows = Object.values(cards(f, id)).flat();
      for (const key of ["regulation", "octcSeries"]) expect(rows.filter((r) => r === t(id, key)).length, `${id} ${key}`).toBeLessThanOrEqual(1);
    }
  });
});

describe("names (2027-01-01)", () => {
  it("the last entry of ±N says steps, and opens nothing else", () => {
    expect(t("zh", "customPos")).toBe("自定义级数");
    expect(t("en", "customPos")).toBe("Custom steps");
    for (const { id } of LANG_OPTIONS) {
      expect(t(id, "customPos")).not.toMatch(/…|\.\.\./);
      expect(t(id, "customPosPlaceholder"), "gone").toBe("customPosPlaceholder");
    }
  });
  it("each distance has one name of its own, a1 that of the contacts it is between (2027-01-02)", () => {
    expect([distanceName("zh", "a"), distanceName("zh", "a1"), distanceName("zh", "earth")]).toEqual(["调压绕组首末端", "选择器触头之间", "对地"]);
    for (const { id } of LANG_OPTIONS) {
      const names = distances.map((d) => distanceName(id, d.id));
      expect(new Set(names).size, id).toBe(distances.length);
      expect(names.join(), id).not.toMatch(/(^|,)[abc]\d? /);
    }
  });
});

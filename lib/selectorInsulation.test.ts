import { describe, expect, it } from "vitest";
import { coversInternal, internalInsulation, internalPeak, resolveSelectorSize } from "./catalog";
import { runCli } from "./cli";
import { selectOltc } from "./engine";
import { statedDistances } from "./insulationRules";
import { patchInput, setMounting } from "./formEdits";
import { liveInput,
  INITIAL_FORM,
  formSelectInput,
  pickPhases,
  pickRegulation,
  readLine,
  supportsSelectorGrade,
  toOctc,
} from "./formState";
import { decodeForm, encodeForm } from "./formUrl";
import { localizeNote } from "./noteI18n";
import type { SelectInput } from "./types";

/**
 * 2026-11-20: the selector grade from the stated withstand on all four inner
 * distances (a / b / c1 / c2), not only a. Tables: SHZV 4-2, CM2 / CM 2, CMD 2.
 */

function cli(line: string): { code: number; out: string; err: string } {
  let out = "";
  let err = "";
  const code = runCli([...line.split(" "), "--no-update-check"], {
    stdout: (s) => {
      out += s;
    },
    stderr: (s) => {
      err += s;
    },
  });
  return { code, out, err };
}
const first = (line: string) => cli(line).out.split(/\r?\n/)[0];

const BASE: SelectInput = {
  mounting: "in_tank",
  medium: "oil_vacuum",
  preferVacuum: true,
  phases: "III",
  connection: "Y",
  throughCurrentA: 600,
  umKv: 72.5,
  stepVoltageV: 1500,
  regulation: "reversing",
  plusMinusSteps: 8,
  midPositions: 3,
  positions: 19,
  pitch: 10,
  selectorSize: "auto",
  preferStructure: "combined",
  mdu: "none",
};

describe("brochure tables carry c1 and c2", () => {
  it("SHZV C and the CM2 C differ on c1 and c2", () => {
    expect(internalInsulation("shzv", "C")).toMatchObject({ c1_li: 550, c1_pf: 180, c2_li: 550, c2_pf: 195 });
    expect(internalInsulation("cm2", "C")).toMatchObject({ c1_li: 545, c1_pf: 178, c2_li: 550, c2_pf: 182 });
    expect(internalInsulation("cm", "B")).toMatchObject({ c1_li: 485, c1_pf: 143, c2_li: 495, c2_pf: 150 });
  });

  it("covers every stated distance or none", () => {
    expect(coversInternal("B", { b: { li: 265 }, c1: { li: 500, pf: 145 } }, "shzv")).toBe(true);
    expect(coversInternal("B", { b: { li: 265 }, c1: { li: 501 } }, "shzv")).toBe(false);
    expect(internalPeak("C", { a: { li: 100 }, c2: { pf: 195 } }, "shzv")).toMatchObject({
      distance: "c2",
      test: "pf",
      ratio: 1,
    });
  });
});

describe("grade from b / c1 / c2", () => {
  it("each distance raises the grade on its own table", () => {
    expect(resolveSelectorSize(72.5, "auto", 0, 0, "shzv").size).toBe("B");
    expect(resolveSelectorSize(72.5, "auto", 0, 0, "shzv", false, undefined, { b: { li: 300 } }).size).toBe("C");
    expect(resolveSelectorSize(72.5, "auto", 0, 0, "shzv", false, undefined, { c1: { li: 546 } }).size).toBe("C");
    // CM2 C holds 545 on c1, not 550.
    expect(resolveSelectorSize(72.5, "auto", 0, 0, "cm2", false, undefined, { c1: { li: 546 } }).size).toBe("D");
    expect(resolveSelectorSize(72.5, "auto", 0, 0, "shzv", false, undefined, { c2: { pf: 240 } }).size).toBe("DE");
    expect(resolveSelectorSize(72.5, "auto", 0, 0, "shzv", false, undefined, { c2: { pf: 260 } }).size).toBe("E");
    expect(resolveSelectorSize(72.5, "auto", 0, 0, "shzv", false, undefined, { c2: { pf: 281 } }).size).toBeNull();
    // Only SHZV has E: any other family stops at DE.
    expect(resolveSelectorSize(72.5, "auto", 0, 0, "shzvg", false, undefined, { c2: { pf: 260 } }).size).toBeNull();
    expect(resolveSelectorSize(72.5, "E", 0, 0, "cm2").size).toBeNull();
  });

  it("a stated a may lower the grade, but not below what b needs", () => {
    expect(resolveSelectorSize(170, "auto", 260, 50, "cm2", true).size).toBe("B");
    const held = resolveSelectorSize(170, "auto", 260, 50, "cm2", true, undefined, { c1: { li: 520 } });
    // 170 kV defaults to C since 2026-12-18: c1 holds the Um default, nothing lowered.
    expect(held.size).toBe("C");
    expect(held.loweredFrom).toBeUndefined();
  });

  it("a picked letter is raised when it does not cover", () => {
    const pick = resolveSelectorSize(72.5, "B", 0, 0, "shzv", false, undefined, { b: { pf: 100 } });
    expect(pick).toEqual({ size: "D", raisedFrom: "B" });
  });
});

describe("which distances a unit has", () => {
  const all = {
    insulBBilKv: 300,
    insulC1BilKv: 520,
    insulC1PfKv: 150,
    insulC2PfKv: 200,
  };
  it("single-phase: no b, no c2 (and c1 on coarse / fine only)", () => {
    expect(statedDistances(all, "I", "coarse_fine")).toEqual({ c1: { li: 520, pf: 150 } });
    expect(statedDistances(all, "I", "reversing")).toEqual({});
  });
  it("linear and reversing: no c1, no c2", () => {
    expect(statedDistances(all, "III", "linear")).toEqual({ b: { li: 300, pf: 0 } });
    expect(statedDistances(all, "III", "reversing")).toEqual({ b: { li: 300, pf: 0 } });
  });
  it("two-phase and three-phase on coarse / fine: all three", () => {
    expect(Object.keys(statedDistances(all, "III", "coarse_fine"))).toEqual(["b", "c1", "c2"]);
    expect(Object.keys(statedDistances(all, "II", "coarse_fine"))).toEqual(["b", "c1", "c2"]);
    expect(Object.keys(statedDistances(all, "II", "reversing"))).toEqual(["b"]);
  });
});

describe("engine", () => {
  const top = (more: Partial<SelectInput>) => selectOltc({ ...BASE, ...more });

  it("c1 LI 560 takes 72.5 from B to D on coarse / fine and the reason names it", () => {
    expect(top({ regulation: "coarse_fine" }).results[0]!.model).toMatch(/\/72\.5B-/);
    const r = top({ regulation: "coarse_fine", insulC1BilKv: 560 }).results[0]!;
    expect(r.model).toMatch(/\/72\.5D-/);
    expect(r.reasonsEn.join(" ")).toContain("c1 LI 560 kV");
    expect(r.reasonsZh.join(" ")).toContain("c1 雷电 560 kV");
  });

  it("linear and reversing regulation ignore c1 and c2", () => {
    const lin = top({ regulation: "linear", plusMinusSteps: undefined, positions: 9, insulC1BilKv: 560 });
    expect(lin.results[0]!.model).toMatch(/\/72\.5B-/);
    const rev = top({ regulation: "reversing", insulC1BilKv: 560, insulC2PfKv: 300 });
    expect(rev.results[0]!.model).toMatch(/\/72\.5B-/);
  });

  it("two-phase units check phase-to-phase b and c2", () => {
    const bBump = top({ phases: "II", connection: "any", insulBBilKv: 300 });
    expect(bBump.results[0]!.model).toMatch(/^CM2II-600\/72\.5C-/);
    const c2Bump = top({ phases: "II", connection: "any", regulation: "coarse_fine", insulC2PfKv: 200 });
    expect(c2Bump.results[0]!.model).toMatch(/^CM2II-600\/72\.5D-/);
  });

  it("above DE on every distance: says the stated insulation is too high", () => {
    const r = top({ regulation: "coarse_fine", insulC1PfKv: 300 });
    expect(r.ok).toBe(false);
    expect(r.errorsEn[0]).toMatch(/^Stated insulation \(a \/ b \/ c1 \/ c2\)/);
    expect(localizeNote(r.errorsEn[0]!, "es")).toMatch(/^El aislamiento indicado/);
  });

  it("c2 above DE on coarse / fine: three single-phase units, which have no c2 inside", () => {
    expect(top({ regulation: "coarse_fine", insulC2PfKv: 300 }).results[0]!.model).toMatch(/^3xCM2I-600\/72\.5B-/);
  });

  it("a picked letter keeps to the families that carry one", () => {
    // Construction Auto would give a compound CV2 here, which has no letter to pick.
    const duty = { preferStructure: "auto" as const, throughCurrentA: 350, umKv: 40.5 };
    expect(top(duty).results[0]!.selectorSize).toBe("");
    const picked = top({ ...duty, selectorSize: "C" });
    expect(picked.results.every((r) => r.selectorSize !== "")).toBe(true);
    // Combined types start at Um 72.5 kV.
    expect(picked.results[0]!.model).toMatch(/\/72\.5C-/);
    const clash = top({ ...duty, selectorSize: "C", preferStructure: "compound" });
    expect(clash.ok).toBe(false);
    expect(clash.errorsZh[0]).toContain("复合式没有分接选择器等级");
    expect(localizeNote(clash.errorsEn[0]!, "id")).not.toBe(clash.errorsEn[0]);
    const none = top({ ...duty, selectorSize: "C", mounting: "dry_type", medium: "dry" });
    expect(none.ok).toBe(false);
  });

  it("CV2 checks b / c1 / c2 against its own brochure table (Y rejects 300 kV b; D raises to 72.5 kV)", () => {
    // Y star-neutral CV2 has b = 200 kV LI: auto moves to CM2 72.5C; compound lock falls back to 3xCV2I (no b inside).
    const autoY = top({ preferStructure: "auto", throughCurrentA: 350, umKv: 40.5, connection: "Y", insulBBilKv: 300 });
    expect(autoY.results[0]!.model).toMatch(/^CM2III-500Y\/72\.5C-/);
    const compY = top({ preferStructure: "compound", throughCurrentA: 350, umKv: 40.5, connection: "Y", insulBBilKv: 300 });
    expect(compY.results[0]!.model).toMatch(/^3xCV2I-350\/40\.5-/);
    // D connection CV2: 40.5 has b1=200 LI, 72.5 has b1=350 LI → steps up to 72.5.
    const compD = top({ preferStructure: "compound", throughCurrentA: 350, umKv: 40.5, connection: "D", insulBBilKv: 300 });
    expect(compD.results[0]!.model).toMatch(/^CV2III-350D\/72\.5-/);
    // CV2 12-contact a AC is 60 kV (10-contact is 50 kV); c1 at 72.5 is 400/100, at 126 is 470/120.
    const c1Bump = top({
      preferStructure: "compound",
      throughCurrentA: 350,
      umKv: 40.5,
      connection: "D",
      regulation: "coarse_fine",
      insulC1BilKv: 450,
    });
    expect(c1Bump.results[0]!.model).toMatch(/^CV2III-350D\/126-/);
  });

  it("CV / SV check pitch-dependent a (12-contact 180 LI) and 40.5 kV earth 85/225 kV", () => {
    // 12-contact CV (pm 10 → 12211W, pitch 12) has a = 180 LI; 190 LI must reject CV and pick CM.
    const cv12 = top({
      medium: "oil",
      preferVacuum: false,
      preferStructure: "auto",
      throughCurrentA: 300,
      umKv: 40.5,
      plusMinusSteps: 10,
      positions: 21,
      midPositions: 1,
      pitch: 12,
      stepVoltageV: 1000,
      acrossTapBilKv: 190,
    });
    expect(cv12.results[0]!.seriesCode).toBe("CM");
    // 40.5 kV oil compound earth BIL is 225 kV; 250 kV earth BIL moves CV to 72.5 kV.
    const earth = top({
      medium: "oil",
      preferVacuum: false,
      preferStructure: "compound",
      throughCurrentA: 300,
      umKv: 40.5,
      stepVoltageV: 1000,
      bilKv: 250,
    });
    expect(earth.results[0]!.model).toMatch(/^CVIII-350Y\/72\.5-/);
    expect(earth.results[0]!.earthBilKv).toBe(350);
  });

  it("HWV checks a / b / c1 / c2 (40.5 a=135 LI bumps to 72.5 a=265 LI; >265 fails)", () => {
    const bump = top({
      mounting: "on_tank",
      preferStructure: "auto",
      throughCurrentA: 400,
      umKv: 40.5,
      acrossTapBilKv: 200,
    });
    expect(bump.ok).toBe(true);
    expect(bump.results[0]!.model).toMatch(/^HWVIII-400Y\/72\.5-/);
    const over = top({
      mounting: "on_tank",
      preferStructure: "auto",
      throughCurrentA: 400,
      umKv: 40.5,
      acrossTapBilKv: 300,
    });
    expect(over.ok).toBe(false);
  });

  it("dry CVT (a=50/15, b=75/35) and CZ (a=80/20 @40.5, 120/27 @72.5) do not inherit CV2 200/50", () => {
    const cvtOk = top({
      mounting: "dry_type",
      medium: "dry",
      preferStructure: "auto",
      regulation: "linear",
      plusMinusSteps: undefined,
      midPositions: 0,
      positions: 5,
      throughCurrentA: 150,
      umKv: 12,
      stepVoltageV: 400,
      acrossTapBilKv: 50,
      insulBBilKv: 75,
    });
    expect(cvtOk.ok).toBe(true);
    expect(cvtOk.results[0]!.seriesCode).toBe("CVT");

    const cvtOver = top({
      mounting: "dry_type",
      medium: "dry",
      preferStructure: "auto",
      regulation: "linear",
      plusMinusSteps: undefined,
      midPositions: 0,
      positions: 5,
      throughCurrentA: 150,
      umKv: 12,
      stepVoltageV: 400,
      acrossTapBilKv: 100,
    });
    expect(cvtOver.ok).toBe(true);
    // CVT (50 LI) and CZ 40.5 (80 LI) both reject 100 LI → bumps to 3xCZI at 72.5 kV (120 LI).
    expect(cvtOver.results[0]!.model).toMatch(/^3xCZI-500\/72\.5-/);

    const czOver = top({
      mounting: "dry_type",
      medium: "dry",
      preferStructure: "auto",
      regulation: "linear",
      plusMinusSteps: undefined,
      midPositions: 0,
      positions: 9,
      throughCurrentA: 400,
      umKv: 40.5,
      stepVoltageV: 500,
      acrossTapBilKv: 150,
    });
    expect(czOver.ok).toBe(false);
    expect(czOver.errorsZh[0]).not.toContain("分接选择器等级");
    expect(localizeNote(czOver.errorsEn[0]!, "es")).not.toBe(czOver.errorsEn[0]);

    // Dry CZ is linear-only: ±2 on a tender line gives 5 positions, not reversing 7.
    let dryOut = "";
    runCli(
      ["--line", "1.6MVA 10kV±2×2.5%/0.4kV Dyn11", "--tap", "line", "--winding", "delta", "--mount", "dry", "--across-li", "100", "--no-update-check"],
      { stdout: (s) => (dryOut += s), stderr: () => {} },
    );
    expect(dryOut.split(/\r?\n/)[0]).toBe("3xCZI-500/72.5-5");
    // CLI --earth-li checks each family's own brochure earth table (OCTC 72.5 is 325 kV; HWDK 72.5 is 400 kV).
    expect(first("--octc --iu 600 --um 72.5 --pos 5 --conn Y --earth-li 350")).toBe("WSLIV-600Y/126-6x5A");
    expect(first("--mount reactor --iu 1500 --um 72.5 --earth-li 400 --b-li 350 --across-li 250")).toBe(
      "HWDKIII-1500Y/72.5-17",
    );
  });

  it("HWDK reactor checks a=250/70, b=250/95 @40.5 → 400/140 @72.5, and 72.5 earth 400 kV LI", () => {
    const r = top({
      mounting: "reactor",
      medium: "oil",
      preferVacuum: false,
      preferStructure: "auto",
      throughCurrentA: 1500,
      umKv: 40.5,
      bilKv: 400,
      insulBBilKv: 350,
      acrossTapBilKv: 250,
    });
    expect(r.ok).toBe(true);
    expect(r.results[0]!.model).toMatch(/^HWDKIII-1500Y\/72\.5-/);
    expect(r.results[0]!.earthBilKv).toBe(400);
    const overA = top({
      mounting: "reactor",
      medium: "oil",
      preferVacuum: false,
      preferStructure: "auto",
      throughCurrentA: 1500,
      umKv: 72.5,
      acrossTapBilKv: 300,
    });
    expect(overA.ok).toBe(false);
  });

  it("SHZVG C-grade b covers 365 kV LI per SHZVG brochure Table 4-3", () => {
    expect(internalInsulation("shzvg", "C").b_li).toBe(365);
    const r = top({
      throughCurrentA: 1300,
      umKv: 72.5,
      insulBBilKv: 365,
    });
    expect(r.ok).toBe(true);
    expect(r.results[0]!.model).toMatch(/^SHZVGIII-1300Y\/72\.5C-/);
  });
});

describe("CLI matches the form", () => {
  const duty = "--iu 600 --um 72.5 --structure combined";

  it("--c1-li / --b-ac set the grade", () => {
    expect(first(duty)).toMatch(/\/72\.5B-/);
    expect(first(`${duty} --reg G --c1-li 560`)).toMatch(/\/72\.5D-/);
    expect(first(`${duty} --b-ac 82`)).toMatch(/\/72\.5C-/);
    expect(cli(`${duty} --reg G --c1-li 560 --json`).out).toContain('"c1 LI 560 kV"');
  });

  it("--grade keeps a letter that covers and raises one that does not", () => {
    expect(first(`${duty} --grade C`)).toMatch(/\/72\.5C-/);
    const raised = cli(`${duty} --grade B --b-li 300`);
    expect(raised.out.split(/\r?\n/)[0]).toMatch(/\/72\.5C-/);
    expect(raised.out).toContain("分接选择器等级已按绝缘要求自动由 B 级升为 C 级。");
  });

  it("refuses the on-load flags with --octc and a letter that is no grade", () => {
    expect(cli("--iu 600 --um 72.5 --octc --grade C").code).not.toBe(0);
    expect(cli("--iu 600 --um 72.5 --octc --c2-ac 100").code).not.toBe(0);
    expect(cli(`${duty} --grade F`).code).not.toBe(0);
  });
});

describe("form", () => {
  const typed = {
    ...INITIAL_FORM,
    input: { ...INITIAL_FORM.input, acrossTapBilKv: 350, insulBPfKv: 82, insulC1BilKv: 560 },
  };

  it("the link keeps the typed distances and the picked letter", () => {
    expect(decodeForm(encodeForm(typed)).form.input).toMatchObject({
      acrossTapBilKv: 350,
      insulBPfKv: 82,
      insulC1BilKv: 560,
    });
    const letter = patchInput(INITIAL_FORM, "selectorSize", "D");
    expect(decodeForm(encodeForm(letter)).form.input.selectorSize).toBe("D");
  });

  it("picking a selector grade keeps the typed distances", () => {
    const f = patchInput(typed, "selectorSize", "C");
    expect(f.input.selectorSize).toBe("C");
    expect(f.input.acrossTapBilKv).toBe(350);
    expect(f.input.insulBPfKv).toBe(82);
    expect(f.input.insulC1BilKv).toBe(560);
  });

  it("a new tender line and 无载 start without the last job's grade", () => {
    const next = readLine(patchInput(typed, "selectorSize", "D"), "40 MVA 110/11 kV YNd11 ±8×1.25%");
    expect(next.input.selectorSize).toBe("auto");
    const off = toOctc(typed);
    expect(liveInput(off).insulC1BilKv).toBeUndefined();
    expect(off.input.acrossTapBilKv).toBe(350);
    expect(off.input.insulBPfKv).toBe(82);
  });

  it("a picked selector grade does not count on compound or non-in-tank types", () => {
    const picked = patchInput(INITIAL_FORM, "selectorSize", "C");
    expect(supportsSelectorGrade(picked)).toBe(true);

    const comp = patchInput(picked, "preferStructure", "compound");
    expect(supportsSelectorGrade(comp)).toBe(false);
    expect(liveInput(comp).selectorSize).toBe("auto");
    const compSized = formSelectInput(comp);
    expect(compSized.ok).toBe(true);
    if (compSized.ok) {
      expect(compSized.input.selectorSize).toBe("auto");
      expect(selectOltc(compSized.input).ok).toBe(true);
    }

    for (const mounting of ["on_tank", "external_compartment", "dry_type", "reactor"] as const) {
      const moved = setMounting(picked, mounting);
      expect(supportsSelectorGrade(moved), mounting).toBe(false);
      const sized = formSelectInput(moved);
      expect(sized.ok, mounting).toBe(true);
      if (sized.ok) expect(sized.input.selectorSize, mounting).toBe("auto");
      expect(liveInput(setMounting(moved, "in_tank")).selectorSize, mounting).toBe("C");
    }
  });

  it("c1 / c2 count on coarse_fine only and b / c2 on several phases only", () => {
    const coarse = {
      ...pickRegulation(INITIAL_FORM, "coarse_fine"),
      input: {
        ...pickRegulation(INITIAL_FORM, "coarse_fine").input,
        acrossTapBilKv: 300,
        insulBBilKv: 320,
        insulC1BilKv: 560,
        insulC2PfKv: 200,
      },
    };
    const rev = pickRegulation(coarse, "reversing");
    expect(liveInput(rev).insulC1BilKv).toBeUndefined();
    expect(liveInput(rev).insulC2PfKv).toBeUndefined();
    expect(liveInput(pickRegulation(rev, "coarse_fine"))).toMatchObject({ insulC1BilKv: 560, insulC2PfKv: 200 });
    expect(rev.input.acrossTapBilKv).toBe(300);
    expect(rev.input.insulBBilKv).toBe(320);

    const lin = pickRegulation(coarse, "linear");
    expect(liveInput(lin).insulC1BilKv).toBeUndefined();
    expect(liveInput(lin).insulC2PfKv).toBeUndefined();

    // Even a stale URL carrying c1/c2 on reversing drops them before sizing.
    const staleRev = { ...rev, input: { ...rev.input, insulC1BilKv: 560, insulC2PfKv: 200 } };
    const sizedRev = formSelectInput(staleRev);
    expect(sizedRev.ok).toBe(true);
    if (sizedRev.ok) {
      expect(sizedRev.input.insulC1BilKv).toBeUndefined();
      expect(sizedRev.input.insulC2PfKv).toBeUndefined();
    }

    // Two-phase has b and c2; single-phase does not.
    const two = pickPhases(coarse, "II");
    expect(two.input.insulBBilKv).toBe(320);
    expect(two.input.insulC2PfKv).toBe(200);
    const one = pickPhases(coarse, "I");
    expect(liveInput(one).insulBBilKv).toBeUndefined();
    expect(liveInput(one).insulC2PfKv).toBeUndefined();
    expect(liveInput(pickPhases(one, "III"))).toMatchObject({ insulBBilKv: 320, insulC2PfKv: 200 });
    expect(one.input.insulC1BilKv).toBe(560);
  });
});

describe("OCTC brochure Table 3 & Table 4 rules", () => {
  const OCTC_BASE: SelectInput = {
    ...BASE,
    dutyKind: "octc",
    medium: "oil",
    preferVacuum: false,
    preferStructure: "auto",
    regulation: "linear",
    plusMinusSteps: undefined,
    midPositions: 0,
    positions: 5,
  };
  const top = (more: Partial<SelectInput>) => selectOltc({ ...OCTC_BASE, ...more });

  it("WSL II Y (neutral reversing) upgrades to II D when phase-to-phase b exceeds 70/170 kV", () => {
    const res = top({
      octcSeries: "II",
      throughCurrentA: 600,
      umKv: 72.5,
      positions: 5,
      connection: "Y",
      insulBBilKv: 325,
      insulBPfKv: 140,
    });
    expect(res.ok).toBe(true);
    expect(res.results[0]!.model).toBe("WSLII-600D/72.5-6x5A");
  });

  it("WSL VI (Y-D change-over) selects 3x2B without Y/D at 72.5 kV and stops at 126 kV", () => {
    const res = top({
      octcSeries: "VI",
      throughCurrentA: 600,
      umKv: 72.5,
      positions: 2,
    });
    expect(res.ok).toBe(true);
    expect(res.results[0]!.model).toBe("WSLVI-600/72.5-3x2B");

    const hi = top({
      octcSeries: "VI",
      throughCurrentA: 600,
      umKv: 170,
      positions: 2,
    });
    expect(hi.ok).toBe(false);
  });

  it("OCTC earth insulation at 72.5 kV is 140/325 kV and --contact 9x8 derives 8 positions", () => {
    const res = top({
      throughCurrentA: 600,
      umKv: 72.5,
      positions: undefined,
      plusMinusSteps: undefined,
      octcContact: "9x8",
      connection: "D",
    });
    expect(res.ok).toBe(true);
    expect(res.results[0]!.model).toBe("WSLIV-600D/72.5-9x8D");
    expect(res.results[0]!.positions).toBe(8);
    expect(res.results[0]!.earthPfKv).toBe(140);
    expect(res.results[0]!.earthBilKv).toBe(325);

    const raised = top({
      throughCurrentA: 600,
      umKv: 72.5,
      positions: 5,
      bilKv: 350,
    });
    expect(raised.ok).toBe(true);
    expect(raised.results[0]!.umKv).toBe(126);
  });
});

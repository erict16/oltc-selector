/** #166–#178: what the brochures do not give is not recommended, and what the user did not say is not made up. */
import { describe, expect, it } from "vitest";
import { runCli } from "./cli";
import { decodeForm } from "./formUrl";
import { patchInput, pickRatingEntry, setField, setMounting } from "./formEdits";
import { selectOltc } from "./engine";
import { nearbyTypes } from "./nearby";
import { INITIAL_FORM, formSelectInput, pickOctc, pickOctcSeries, pickSingleUnit, toOltc, type FormState } from "./formState";
import { explainType, readSelectorPanel, runSelect, selectionPanelHash } from "./mcp";
import { commercialTypeExists } from "./typeExists";

const pick = (a: Parameters<typeof runSelect>[0]) =>
  runSelect({ naming: "export", lang: "zh", ...a }) as {
    ok: boolean; model: string | null; status?: string; alts: string[]; errors?: string[]; cautions: string[];
    review?: { checks: { key: string }[]; ratingUnverified?: boolean };
  };
const all = (r: ReturnType<typeof pick>) => [r.model, ...r.alts].join(" ");

describe("#166 linear: one contact per position", () => {
  const link = (pct: number, pitch: number, plus = 6, minus = 5) => {
    const n = plus + minus + 1;
    return `cm=current&a=350&kv=100&tap=line_end&w=delta&um=126&ss=1&sp=${pct}&rg=linear&ps=${n}&pt=${pitch}&mid=0&pms=&pm=&tp=${plus}&tm=${minus}&tr=${plus}_${minus}_${n}_${+(pct / 100).toFixed(6)}`;
  };
  const read = (web: string) => readSelectorPanel({ web, naming: "export" }, { includeUpdateCheck: false }) as { modelExport: string; alts: string[] };
  it.each([[1.5, true], [1.501, false], [1.6, false]] as const)("12 positions at %s %% of 100 kV: CV2 %s", (pct, cv2) => {
    for (const pitch of [10, 12]) {
      const r = read(link(pct, pitch));
      expect([r.modelExport, ...r.alts].some((m) => m.includes("CV2"))).toBe(cv2);
      expect(r.modelExport).toMatch(/-12120$/);
    }
  });
  it("10 positions keep the 10-contact 2000 V", () => {
    expect(read(link(2, 10, 5, 4)).modelExport).toBe("CV2III-350D/126-10100");
    expect(read(link(2.001, 10, 5, 4)).modelExport).not.toContain("CV2");
  });
  it("types with contacts the family lacks do not exist", () => {
    for (const t of ["CV2III-350D/126-10120", "CV2III-350D/126-14193W", "CM2III-600Y/126C-10120"]) expect(commercialTypeExists(t)).toBe(false);
    for (const t of ["CV2III-350D/126-12120", "CV2III-350D/126-10193W"]) expect(commercialTypeExists(t)).toBe(true);
  });
});

describe("#167 CVT: 200 A is known three-phase only", () => {
  const dry = { um: 12, reg: "0", pos: 9, ust: 144, mount: "dry" } as const;
  it("single-phase stops at 160 A, and three-phase never takes three singles", () => {
    expect(pick({ ...dry, iu: 160, phases: "I" }).model).toBe("CVTI-160/12-0909");
    for (const iu of [200, 201]) expect(all(pick({ ...dry, iu, phases: "I" }))).not.toContain("CVT");
    for (const iu of [160, 200]) expect(all(pick({ ...dry, iu, phases: "III" }))).not.toContain("3xCVT");
    expect(commercialTypeExists("CVTI-200/12-0909")).toBe(false);
  });
  it("200 A says its rating is the 160 A one", () => {
    const r = pick({ ...dry, iu: 200, phases: "III" });
    expect(r).toMatchObject({ model: "CVTIII-200Y/12-0909", review: { ratingUnverified: true } });
    expect(r.cautions.join()).toContain("级电压和级容量按 160 A 核");
    expect(pick({ ...dry, iu: 160, phases: "III" }).review?.ratingUnverified).toBe(false);
  });
});

describe("#168 CZ 600 A: 40.5 kV and 9 positions", () => {
  const dry = { reg: "0", ust: 400, mount: "dry" } as const;
  for (const um of [40.5, 72.5]) for (const pos of [9, 17]) {
    it(`${um} kV, ${pos} positions`, () => {
      const known = um === 40.5 && pos === 9;
      const r500 = pick({ ...dry, iu: 500, um, pos });
      expect(r500.model).toBe(`3xCZI-500/${um}-${pos}`);
      expect(r500.alts.some((m) => m.includes("-600/"))).toBe(known);
      for (const iu of [501, 600]) {
        const r = pick({ ...dry, iu, um, pos });
        expect(r.model).toBe(known ? "3xCZI-600/40.5-9" : null);
        if (known) expect(r.review?.ratingUnverified).toBe(true);
        else expect(r.errors![0]).toBe(`开关设备电压 ${um} kV、${pos} 档时，通过电流 ${iu} A 超出干式最大额定（500 A，3×CZI-500）。`);
      }
    });
  }
});

describe("#169 a stated value far off the calculated one holds the type everywhere", () => {
  const cli = (a: string) => {
    let out = "";
    const code = runCli([...a.split(" "), "--no-update-check"], { stdout: (s) => (out += s), stderr: (s) => (out += s) });
    return { code, out };
  };
  const JOB = "--mva 25 --kv 110 --tap neutral --reg W --pm 8 --step-pct 1.25";
  const duty = { mva: 25, kv: 110, tap: "neutral", reg: "W", pm: 8, step_pct: 1.25 } as const;
  it("300 V against 793.9 V", () => {
    const text = cli(`${JOB} --ust 300`);
    expect(text.code).toBe(1);
    expect(text.out.split("\n")[0]).toBe("订货表的 300 V 与计算值 793.9 V 对不上，请核对接线图和分接表。");
    expect(JSON.parse(cli(`${JOB} --ust 300 --json`).out)).toMatchObject({ ok: false, model: null, alts: [], basis: { stepV: 793.9 } });
    expect(pick({ ...duty, ust: 300 })).toMatchObject({ status: "unresolved", model: null, stated: { stepV: 300 } });
    expect(formSelectInput(decodeForm("ss=1&ou=300&sp=1.25&mva=25&kv=110").form)).toMatchObject({ ok: false, held: true });
  });
  it("rounding, a higher star value and no stated % still give a type", () => {
    for (const ust of [780, 794, 1375]) expect(pick({ ...duty, ust }).model).toBeTruthy();
    expect(pick({ iu: 145.8, um: 72.5, conn: "Y", ust: 300 }).model).toBeTruthy();
  });
  it("a current below rated, and an autotransformer either way", () => {
    expect(cli(`${JOB} --imax 100`).code).toBe(1);
    const auto = "--kind auto --mva 25 --hv 220 --mv 110 --tap junction --regulates hv --pm 8 --step-pct 1.25";
    for (const [ust, code] of [[1500, 1], [1588, 0], [1700, 1]]) expect(cli(`${auto} --ust ${ust}`).code).toBe(code);
  });
});

describe("#170 the reason names the rating at this Um", () => {
  const duty = { ust: 1000, reg: "W", pm: 8 } as const;
  it("3000 A at 363 kV, 3600 A at 252 kV, 500 kV above the catalogue", () => {
    expect(pick({ ...duty, iu: 3000, um: 363 }).model).toContain("3xSHZVGI-3000/363DE");
    expect(pick({ ...duty, iu: 3001, um: 363 }).errors![0]).toMatch(/^开关设备电压 363 kV 时，通过电流 3001 A .*3000 A/);
    expect(pick({ ...duty, iu: 3001, um: 252 }).model).toContain("3xSHZVGI-3600/252");
    expect(pick({ ...duty, iu: 3601, um: 252 }).errors![0]).toMatch(/^通过电流 3601 A .*3600 A/);
    expect(pick({ ...duty, iu: 3000, um: 500 }).errors![0]).toContain("363 kV");
  });
});

describe("#171 WLG is a two-phase unit", () => {
  it("does not multiply a two-phase unit by three", () => {
    const r = pick({ octc: true, structure: "drum", series: "VIII", iu: 800, um: 40.5, pos: 2, conn: "Y", phases: "III" });
    expect(r.model).toBeFalsy();
    expect(r.errors![0]).toContain("接线图");
  });
});

describe("#172 the page link keeps an unstated step voltage unstated", () => {
  const cases = [40.5, 72.5, 126, 145, 252, 363].flatMap((um) => [350, 600, 1500].map((iu) => [um, iu] as const));
  const panelOf = (a: Parameters<typeof runSelect>[0]) => {
    const r = runSelect(a);
    const web = selectionPanelHash(a, r);
    expect(web).not.toBe("");
    return [r, readSelectorPanel({ web, naming: a.naming, lang: a.lang }, { includeUpdateCheck: false })] as [Record<string, unknown>, Record<string, unknown>];
  };
  const keys = (r: Record<string, unknown>) => (r.review as { checks: { key: string }[] }).checks.map((c) => c.key);
  it.each(cases)("Um %s kV, %i A", (um, iu) => {
    const [r, panel] = panelOf({ iu, um, conn: "D", reg: "W", pm: 8, naming: "export", lang: "zh" });
    expect(panel.modelExport).toBe(r.modelExport);
    for (const x of [r, panel]) {
      expect(keys(x)).not.toContain("V");
      expect(keys(x)).not.toContain("kVA");
      expect((x.cautions as string[]).join()).toContain("未给级电压");
    }
  });
  it("a stated step voltage, D or Y, is checked on both sides", () => {
    for (const conn of ["D", "Y"] as const) {
      const [r, panel] = panelOf({ iu: 600, um: 145, conn, reg: "W", pm: 8, ust: 1650, naming: "export", lang: "zh" });
      expect(panel.modelExport).toBe(r.modelExport);
      for (const x of [r, panel]) expect(keys(x)).toContain("V");
    }
  });
});

const run = (a: string[]) => {
  let out = "";
  const code = runCli([...a, "--no-update-check"], { stdout: (x) => (out += x), stderr: (x) => (out += x) });
  return { code, out };
};
const flags = (a: string) => a.split(" ");

describe("#173 one unit's MVA in the line, a total beside it", () => {
  const line = (mva: number) => ["--line", `${mva}MVA 230/115/33kV YNa0d11 single-phase`, "--pm", "8", "--step-pct", "1.25"];
  for (const tap of ["neutral", "junction", "mv-line"]) for (const mva of [50, 75, 100, 125, 150]) {
    it(`${mva} MVA per unit, ${tap}`, () => {
      const at = [...line(mva), "--tap", tap, "--json"];
      const alone = JSON.parse(run(at).out);
      const total = JSON.parse(run([...at, "--mva", String(3 * mva)]).out);
      expect([total.model, total.basis?.maxA]).toEqual([alone.model, alone.basis?.maxA]);
      const clash = run([...at, "--mva", String(mva)]);
      expect(clash.code).toBe(1);
      expect(JSON.parse(clash.out)).toMatchObject({ ok: false, model: null, alts: [], umChoices: [] });
    });
  }
  it("the MCP holds it too, and the page's one-unit entry equals the total", () => {
    const at = { line: "100MVA 230/115/33kV YNa0d11 single-phase", tap: "junction", pm: 8, step_pct: 1.25 } as const;
    expect(pick({ ...at, mva: 100 })).toMatchObject({ status: "unresolved", model: null, errors: [expect.stringContaining("单台 100 MVA")] });
    for (const a of [at, { ...at, mva: 300 }]) {
      const r = runSelect(a), panel = readSelectorPanel({ web: selectionPanelHash(a, r) }, { includeUpdateCheck: false });
      expect(panel.modelExport).toBe(r.modelExport);
    }
    const unit = formSelectInput(setField(pickSingleUnit(INITIAL_FORM, true), "transformerMva", 10));
    const bank = formSelectInput(setField(INITIAL_FORM, "transformerMva", 30));
    expect(unit.ok && bank.ok && unit.input.throughCurrentA).toBe(bank.ok && bank.input.throughCurrentA);
  });
});

describe("single-phase units in a bank take one single-phase switch each", () => {
  const units = { line: "single-phase transformer 75 MVA per unit, three units in a three-phase bank, 230/√3 ±8×1.25% / 13.8 kV", tap: "neutral" } as const;
  it("III typed for the bank never gives a three-phase switch, and says how many", () => {
    const alone = runSelect(units), bank = runSelect({ ...units, phases: "III" });
    expect(bank.modelExport).toBe("CM2I-800/72.5B-10193W");
    expect(bank.modelExport).toBe(alone.modelExport);
    expect(bank.cautions).toContain("单相变压器每台配一只开关，三台一组共需 3 只。");
  });
  it("an order's 3x type for the bank still checks", () => {
    for (const type of ["CM2I-800/72.5B-10193W", "3xCM2I-800/72.5B-10193W"]) {
      const r = explainType(type, "zh", { ...units, phases: "III" }) as { review?: { configurationFits: boolean } };
      expect(r.review?.configurationFits).toBe(true);
    }
  });
});

describe("#174 a loaded tertiary needs the maker's current", () => {
  const T = flags("--mva 250 --kind auto --hv 230 --mv 115 --tap neutral --pm 8 --step-pct 1.25");
  it("text and JSON hold the type, 690 A releases it", () => {
    const text = run([...T, "--tertiary-loaded"]);
    expect([text.code, text.out.split("\n")[0]]).toEqual([1, "第三绕组带载，请提供厂家确认的各档最大通过电流后再选型。"]);
    expect(JSON.parse(run([...T, "--tertiary-loaded", "--json"]).out)).toMatchObject({ ok: false, model: null, alts: [], umChoices: [] });
    expect(JSON.parse(run([...T, "--tertiary-loaded", "--os-imax", "690", "--json"]).out)).toMatchObject({ ok: true, resolved: { throughCurrentA: 690 } });
    expect(JSON.parse(run([...T, "--json"]).out).resolved.throughCurrentA).toBeCloseTo(684.6, 0);
    const said = ["--line", "250MVA 230±8x1.25%/115/33kV YNa0d11 loaded tertiary", "--tap", "neutral"];
    expect(run(said).code).toBe(1);
  });
});

describe("#175 dry types are linear only", () => {
  const duty = { iu: 120, um: 12, conn: "Y", mount: "dry", ust: 140, earth_li: 75, earth_ac: 35, across_li: 40, across_ac: 10,
    b_li: 60, b_ac: 25, a1_li: 10, a1_ac: 4, lang: "zh", naming: "export" } as const;
  it("W asks for the wiring in the pick and in the check, linear passes", () => {
    for (const [reg, status] of [[{ reg: "W", pm: 4 }, "verify_wiring"], [{ reg: "0", pos: 9 }, "screened"], [{ pm: 4 }, "screened"]] as const) {
      expect(explainType("CVTIII-160Y/12-0909", "zh", { ...duty, ...reg })).toMatchObject({ exists: true, review: { status } });
      expect(runSelect({ ...duty, ...reg })).toMatchObject({ model: "CVTIII-160Y/12-0909", status });
    }
    expect(pick({ iu: 300, um: 40.5, mount: "dry", ust: 400, reg: "W", pm: 4 }).cautions.join()).toContain("CZ 样本只有线性调");
  });
  it("dry on the page starts linear, and leaving it puts the form back", () => {
    const dry = setMounting(INITIAL_FORM, "dry_type");
    expect(dry.input.regulation).toBe("linear");
    expect(setMounting(dry, "in_tank")).toEqual(INITIAL_FORM);
  });
});

describe("#176 an incomplete type is not passed on either connection", () => {
  const duty = { iu: 300, um: 72.5, reg: "W", pm: 8, ust: 900, earth_li: 350, earth_ac: 140, across_li: 100, across_ac: 30,
    b_li: 100, b_ac: 40, a1_li: 90, a1_ac: 20 } as const;
  it.each(["Y", "D"] as const)("duty on %s", (conn) => {
    expect(explainType("CV2III-350/72.5-10193W", "zh", { ...duty, conn })).toMatchObject({
      complete: false, candidates: ["CV2III-350Y/72.5-10193W", "CV2III-350D/72.5-10193W"], review: { status: "verify_wiring" },
    });
    for (const own of ["Y", "D"]) {
      expect(explainType(`CV2III-350${own}/72.5-10193W`, "zh", { ...duty, conn })).toMatchObject({ review: { status: own === conn ? "screened" : "outside" } });
    }
  });
  it("families made on Y alone keep their short form, and no odd number of units exists", () => {
    expect(explainType("CM2III-500/72.5B-10193W")).not.toHaveProperty("candidates");
    for (const t of ["0xCV2III-350Y/72.5-10193W", "2xCV2III-350Y/72.5-10193W", "9xCV2III-350Y/72.5-10193W", "0xCM2I-500/126C-10193W", "6xCM2I-500/126C-10193W"]) {
      expect(commercialTypeExists(t)).toBe(false);
    }
    for (const t of ["CM2I-500/126C-10193W", "2xCM2I-500/126C-10193W", "3xCM2I-500/126C-10193W"]) expect(commercialTypeExists(t)).toBe(true);
  });
});

describe("#177 a above DE: SHZV grade E, and SHZVG's is only named", () => {
  const duty = { iu: 1300, um: 170, conn: "Y", reg: "W", pm: 8, ust: 1800 } as const;
  it("550, 551, 670 and 671 kV", () => {
    expect(pick({ ...duty, across_li: 550 }).model).toBe("SHZVGIII-1300Y/170DE-10193W");
    for (const li of [551, 670]) {
      const r = pick({ ...duty, across_li: li });
      expect(r.model).toBe("3xSHZVI-1500/170E-10193W");
      expect(r.cautions!.join()).toContain("能否改用一台三相 SHZVG");
    }
    // Above the largest SHZV there is only the grade the SHZVG book names.
    const big = pick({ ...duty, iu: 2500, ust: 1500, across_li: 600 });
    expect([big.model, big.alts]).toEqual([null, []]);
    expect(big.errors![0]).toContain("须向厂家核实");
    expect(pick({ ...duty, across_li: 671 }).errors![0]).toContain("超过样本所列的全部等级");
    expect(pick({ ...duty, across_ac: 181 }).errors![0]).toContain("超过样本所列的全部等级");
  });
});

describe("#178 Y-D and series-parallel switches have two positions", () => {
  it.each([["drum", "VIII", 40.5, "WLGVIII-800/40.5-4x2A"], ["cage", "VIII", 72.5, "WSLVIII-800/72.5-5x2B"], ["cage", "VI", 72.5, "WSLVI-800/72.5-3x2B"]] as const)(
    "%s %s", (structure, series, um, model) => {
      const duty = { octc: true, iu: 800, conn: "Y", phases: structure === "drum" ? "II" : "III" } as const;
      expect(pick({ ...duty, structure, series, um, pos: 2 }).model).toBe(model);
      for (const pos of [3, 5, 6]) {
        const r = pick({ ...duty, structure, series, um, pos });
        expect(r.model).toBeNull();
        expect(r.errors![0]).toContain(`只有 2 个工作位置，要求 ${pos} 个`);
      }
    });
  it("the untouched ±2 follows the wiring on the page and comes back; typed steps stay", () => {
    const f = pickOctc(INITIAL_FORM);
    const viii = pickOctcSeries(f, "VIII");
    expect([viii.tapPlus, viii.tapMinus, viii.input.positions]).toEqual([1, 0, 2]);
    expect(formSelectInput(viii).ok).toBe(true);
    const back = pickOctcSeries(viii, "auto");
    expect([back.tapPlus, back.tapMinus, back.input.positions]).toEqual([2, 2, 5]);
    expect(pickOctcSeries({ ...f, tapPlus: 3, tapMinus: 3 }, "VIII").tapPlus).toBe(3);
  });
  const typeOf = (f: FormState) => {
    const r = formSelectInput(f);
    return r.ok ? selectOltc(r.input).results[0]?.model : undefined;
  };
  it.each(["VI", "VIII"] as const)("%s, then on load, then off circuit again still gives a type", (series) => {
    const again = pickOctc(toOltc(pickOctcSeries(pickOctc(INITIAL_FORM), series)));
    expect([again.input.octcSeries, again.input.positions]).toEqual([series, 2]);
    expect(typeOf(again)).toMatch(new RegExp(`^W[SD]L${series}-`));
  });
  it("the refusal names the verified voltage range and keeps the wiring", () => {
    const refused = pick({ octc: true, iu: 2100, um: 252, series: "VIII" });
    expect(refused.model).toBeNull();
    expect(refused.errors![0]).toContain("最高到 126 kV");
    const f = pickOctcSeries(pickOctc(INITIAL_FORM), "VIII");
    const big = setField(patchInput(pickRatingEntry(f, "lowest_tap"), "throughCurrentA", 2100), "earthUm", 252);
    expect(typeOf(big)).toBeUndefined();
    expect(nearbyTypes(big, "zh").map((n) => n.label)).not.toContain("octcSeries");
  });
});

describe("dry mounting picked off circuit (#175)", () => {
  it("is linear once back on load", () => {
    const f = toOltc(setMounting(pickOctc(INITIAL_FORM), "dry_type"));
    expect(f.input.regulation).toBe("linear");
    const r = formSelectInput(f);
    expect(r.ok && selectOltc(r.input).results[0]?.model).toBe("3xCZI-500/72.5-17");
  });
});

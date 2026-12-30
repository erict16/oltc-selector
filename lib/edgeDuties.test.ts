import { describe, expect, it } from "vitest";
import { runCli } from "./cli";
import { explainType } from "./mcp";
import { selectOltc } from "./engine";

/**
 * The types with the fewest tests (2026-12-30), at the edges of their
 * brochures: CMD brochure, CZ brochure, SV and CV CV / SV brochure, WLG
 * drum brochure, and what lib/hwv.test.ts leaves of HWV.
 */
type Pick = [what: string, flags: string, type: string];
type Check = [what: string, type: string, duty: Record<string, unknown>, fits: boolean];
const PICK: Record<string, Pick[]> = {
  CMD: [
    ["III Y above CM's 600 A", "--oil --iu 1000 --ust 3000 --um 126 --conn Y", "CMDIII-1000Y/126.-10193W"],
    ["1000 A, just over 3000 kVA goes to 3 x CM", "--oil --iu 1000 --ust 3010 --um 126 --conn Y", "3xCMI-1200/126C-10193W"],
    ["no III D: 3 x I", "--oil --iu 900 --ust 1000 --um 126 --conn D", "3xCMI-1200/126C-10193W"],
    ["I 2400 at 2333 V", "--oil --iu 2400 --ust 2333 --um 126 --phases I", "CMDI-2400/126.-10193W"],
    ["I 2400 at 2340 V", "--oil --iu 2400 --ust 2340 --um 126 --phases I", "-"],
    ["2401 A", "--oil --iu 2401 --ust 1000 --um 126 --phases I", "-"],
    ["4000 V", "--oil --iu 700 --ust 4000 --um 126 --conn Y", "CMDIII-1000Y/126.-10193W"],
    ["4001 V", "--oil --iu 700 --ust 4001 --um 126 --conn Y", "-"],
    ["Um 363", "--oil --iu 1000 --ust 1000 --um 363 --conn Y", "-"],
    ["±13", "--oil --iu 1000 --ust 1000 --um 126 --conn Y --pm 13", "CMDIII-1000Y/126.-14271W"],
    ["±14 is CM only", "--oil --iu 1000 --ust 1000 --um 126 --conn Y --pm 14", "3xCMI-1200/126C-16313W"],
    ["linear 14", "--oil --iu 1000 --ust 1000 --um 126 --conn Y --reg 0 --pos 14", "CMDIII-1000Y/126.-14140"],
    ["a 460 is D", "--oil --iu 1000 --ust 1000 --um 126 --conn Y --across-li 460", "CMDIII-1000Y/126D-10193W"],
    ["a 491 is DE", "--oil --iu 1000 --ust 1000 --um 126 --conn Y --across-li 491", "CMDIII-1000Y/126DE-10193W"],
    ["a 551", "--oil --iu 1000 --ust 1000 --um 126 --conn Y --across-li 551", "-"],
  ],
  CZ: [
    ["500 A at 650 V", "--mount dry --iu 500 --ust 650 --um 40.5 --reg 0 --pos 9", "3xCZI-500/40.5-9"],
    ["500 A at 652 V", "--mount dry --iu 500 --ust 652 --um 40.5 --reg 0 --pos 9", "-"],
    ["950 V at 342 A", "--mount dry --iu 342 --ust 950 --um 40.5 --reg 0 --pos 9", "3xCZI-500/40.5-9"],
    ["951 V", "--mount dry --iu 100 --ust 951 --um 40.5 --reg 0 --pos 9", "-"],
    ["17 positions", "--mount dry --iu 300 --ust 500 --um 40.5 --reg 0 --pos 17", "3xCZI-500/40.5-17"],
    ["18 positions", "--mount dry --iu 300 --ust 500 --um 40.5 --reg 0 --pos 18", "-"],
    ["600 A at 40.5 kV", "--mount dry --iu 550 --ust 500 --um 40.5 --reg 0 --pos 9", "3xCZI-600/40.5-9"],
    ["600 A at 72.5 kV", "--mount dry --iu 550 --ust 500 --um 72.5 --reg 0 --pos 9", "-"],
    ["earth 201 LI at 40.5", "--mount dry --iu 300 --ust 500 --um 40.5 --reg 0 --pos 9 --earth-li 201", "3xCZI-500/72.5-9"],
    ["a 81 LI at 40.5", "--mount dry --iu 300 --ust 500 --um 40.5 --reg 0 --pos 9 --across-li 81", "3xCZI-500/72.5-9"],
    ["a 121 LI", "--mount dry --iu 300 --ust 500 --um 72.5 --reg 0 --pos 9 --across-li 121", "-"],
    ["short 5.1 kA", "--mount dry --iu 300 --ust 500 --um 40.5 --reg 0 --pos 9 --sc-ka 5.1", "-"],
  ],
  SV: [
    ["500 A at 800 V", "--oil --structure compound --iu 500 --ust 800 --um 40.5 --conn Y", "SVIII-500Y/40.5-10193W"],
    ["500 A at 802 V", "--oil --structure compound --iu 500 --ust 802 --um 40.5 --conn Y", "3xCVI-700/40.5-10193W"],
    ["delta", "--oil --structure compound --iu 450 --ust 800 --um 40.5 --conn D", "SVIII-500D/40.5-10193W"],
    ["±11 at 650 V", "--oil --structure compound --iu 500 --ust 650 --um 40.5 --conn Y --pm 11", "SVIII-500Y/40.5-12231W"],
    ["±12: 14 contacts, no SV", "--oil --structure compound --iu 450 --ust 500 --um 40.5 --conn Y --pm 12", "3xCVI-700/40.5-14273W"],
    ["CV ±11 at 1200 V", "--oil --structure compound --iu 300 --ust 1200 --um 40.5 --conn Y --pm 11", "CVIII-350Y/40.5-12231W"],
    ["CV ±11 at 1210 V: 13310 V", "--oil --structure compound --iu 300 --ust 1210 --um 40.5 --conn Y --pm 11", "-"],
    ["CV ±10 at 1320 V", "--oil --structure compound --iu 300 --ust 1320 --um 40.5 --conn Y --pm 10", "CVIII-350Y/40.5-12233W"],
    ["CV ±10 at 1330 V: 13300 V", "--oil --structure compound --iu 300 --ust 1330 --um 40.5 --conn Y --pm 10", "-"],
    ["CV linear 12 at 1300 V: 14300 V", "--oil --structure compound --iu 300 --ust 1300 --um 40.5 --conn Y --reg 0 --pos 12", "-"],
  ],
  WLG: [
    ["VIII 800 A", "--octc --structure drum --series VIII --iu 800 --um 40.5 --phases II --pos 2", "WLGVIII-800/40.5-4x2A"],
    ["three-phase asks for the diagram", "--octc --structure drum --series VIII --iu 800 --um 40.5 --pos 2", "-"],
    ["VIII 801 A", "--octc --structure drum --series VIII --iu 801 --um 40.5 --phases II --pos 2", "WLGVIII-1000/40.5-3x2A"],
    ["VIII 1001 A", "--octc --structure drum --series VIII --iu 1001 --um 40.5 --phases II --pos 2", "-"],
    ["VIII above 40.5 kV", "--octc --structure drum --series VIII --iu 600 --um 72.5 --phases II --pos 2", "-"],
    ["b 200 LI", "--octc --structure drum --series VIII --iu 800 --um 40.5 --phases II --pos 2 --b-li 200", "WLGVIII-800/40.5-4x2A"],
    ["b 201 LI", "--octc --structure drum --series VIII --iu 800 --um 40.5 --phases II --pos 2 --b-li 201", "-"],
    ["a 91 LI", "--octc --structure drum --series VIII --iu 800 --um 40.5 --phases II --pos 2 --across-li 91", "-"],
    ["earth 201 LI", "--octc --structure drum --series VIII --iu 800 --um 40.5 --phases II --pos 2 --earth-li 201", "-"],
    ["two-phase V", "--octc --structure drum --series V --iu 600 --um 72.5 --phases II --pos 5", "2xWDGV-800/72.5-6x5B"],
    ["short 10 kA", "--octc --structure drum --series VIII --iu 800 --um 40.5 --phases II --pos 2 --sc-ka 10", "WLGVIII-800/40.5-4x2A"],
    ["short 10.1 kA", "--octc --structure drum --series VIII --iu 800 --um 40.5 --phases II --pos 2 --sc-ka 10.1", "WLGVIII-1000/40.5-3x2A"],
    ["short 12.1 kA", "--octc --structure drum --series VIII --iu 800 --um 40.5 --phases II --pos 2 --sc-ka 12.1", "-"],
  ],
};
const oil = { medium: "oil" };
const CHECK: Record<string, Check[]> = {
  CMD: [
    ["400 A at 3300 V", "CMDIII-400Y/72.5B-10193W", { ...oil, iu: 400, um: 72.5, ust: 3300 }, true],
    ["400 A at 3301 V", "CMDIII-400Y/72.5B-10193W", { ...oil, iu: 100, um: 72.5, ust: 3301 }, false],
    ["600 A at 2666 V", "CMDIII-600Y/72.5B-10193W", { ...oil, iu: 600, um: 72.5, ust: 2666 }, true],
    ["600 A at 2675 V", "CMDIII-600Y/72.5B-10193W", { ...oil, iu: 600, um: 72.5, ust: 2675 }, false],
    ["I 1600 at 2750 V", "CMDI-1600/126C-10193W", { ...oil, iu: 1600, um: 126, ust: 2750, phases: "I" }, true],
    ["I 1600 at 2760 V", "CMDI-1600/126C-10193W", { ...oil, iu: 1600, um: 126, ust: 2760, phases: "I" }, false],
    ["400 A short 6.1 kA", "CMDIII-400Y/72.5B-10193W", { ...oil, iu: 350, um: 72.5, ust: 800, sc_ka: 6.1 }, false],
    ["B a 266", "CMDIII-1000Y/72.5B-10193W", { ...oil, iu: 900, um: 72.5, ust: 800, across_li: 266 }, false],
    ["C a 365", "CMDIII-1000Y/126C-10193W", { ...oil, iu: 900, um: 126, ust: 800, across_li: 365 }, true],
    ["C b 351", "CMDIII-1000Y/126C-10193W", { ...oil, iu: 900, um: 126, ust: 800, b_li: 351 }, false],
    ["DE c1 660", "CMDIII-1000Y/126DE-10193G", { ...oil, iu: 900, um: 126, ust: 800, reg: "G", c1_li: 660 }, true],
    ["CMDIII D", "CMDIII-1000D/126C-10193W", { ...oil, iu: 900, um: 126, ust: 800, conn: "D" }, false],
  ],
  SV: [
    ["350 A at 1500 V", "SVIII-500Y/40.5-10193W", { ...oil, iu: 350, um: 40.5, ust: 1500 }, true],
    ["360 A at 1450 V, over 400 kVA", "SVIII-500Y/40.5-10193W", { ...oil, iu: 360, um: 40.5, ust: 1450 }, false],
    ["±11 at 1190 V", "SVIII-500Y/40.5-12231W", { ...oil, iu: 300, um: 40.5, ust: 1190, pm: 11 }, true],
    ["±11 at 1300 V: 14300 V", "SVIII-500Y/40.5-12231W", { ...oil, iu: 300, um: 40.5, ust: 1300, pm: 11 }, false],
    ["a 101 LI", "SVIII-500Y/40.5-10193W", { ...oil, iu: 450, um: 40.5, ust: 800, across_li: 101 }, false],
    ["a 91 LI on 12 contacts", "SVIII-500Y/40.5-12233W", { ...oil, iu: 450, um: 40.5, ust: 500, pm: 10, across_li: 91 }, false],
    ["b 225 LI in D", "SVIII-500D/40.5-10193W", { ...oil, iu: 450, um: 40.5, ust: 800, conn: "D", b_li: 225 }, true],
    ["b 101 LI in Y", "SVIII-500Y/40.5-10193W", { ...oil, iu: 450, um: 40.5, ust: 800, b_li: 101 }, false],
    ["short 7.1 kA", "SVIII-500Y/40.5-10193W", { ...oil, iu: 450, um: 40.5, ust: 800, sc_ka: 7.1 }, false],
    ["14 contacts", "SVIII-500Y/40.5-14273W", { ...oil, iu: 450, um: 40.5, ust: 500, pm: 12 }, false],
  ],
  HWV: [
    ["coarse/fine c1 500", "HWVIII-400Y/72.5-10193G", { mount: "on-tank", iu: 300, um: 72.5, ust: 500, reg: "G", c1_li: 500 }, true],
    ["coarse/fine c2 501", "HWVIII-400Y/72.5-10193G", { mount: "on-tank", iu: 300, um: 72.5, ust: 500, reg: "G", c2_li: 501 }, false],
    ["17.5 kV earth 106", "HWVIII-400D/17.5-10193W", { mount: "on-tank", iu: 300, um: 17.5, ust: 300, conn: "D", earth_li: 106 }, false],
    ["17.5 kV D b 150", "HWVIII-400D/17.5-10193W", { mount: "on-tank", iu: 300, um: 17.5, ust: 300, conn: "D", b_li: 150 }, true],
    ["in tank", "HWVIII-400Y/72.5-10193W", { iu: 300, um: 72.5, ust: 500 }, false],
  ],
  WLG: [
    ["3 x WLG", "3xWLGVIII-800/40.5-4x2A", { octc: true, structure: "drum", series: "VIII", iu: 800, um: 40.5, pos: 2 }, false],
    ["b 201", "WLGVIII-800/40.5-4x2A", { octc: true, structure: "drum", series: "VIII", iu: 800, um: 40.5, pos: 2, phases: "II", b_li: 201 }, false],
    ["800 A", "WLGVIII-800/40.5-4x2A", { octc: true, structure: "drum", series: "VIII", iu: 800, um: 40.5, pos: 2, phases: "II" }, true],
  ],
};

function pick(flags: string) {
  let out = "";
  runCli([...flags.split(" "), "--naming", "export", "--json"], { stdout: (s) => { out += s; }, stderr: () => {} });
  return JSON.parse(out) as { modelExport?: string; errors?: string[] };
}

describe.each(Object.entries(PICK))("%s: the type picked", (_, rows) => {
  it.each(rows)("%s", (_what, flags, type) => {
    expect(pick(flags).modelExport ?? "-").toMatch(new RegExp(`^(${type})$`));
  });
});

describe.each(Object.entries(CHECK))("%s: a type checked", (_, rows) => {
  it.each(rows)("%s", (_what, type, duty, fits) => {
    const r = explainType(type, "zh", duty) as { exists?: boolean; review?: { status: string } };
    expect(r.exists !== false && !!r.review && r.review.status !== "outside").toBe(fits);
  });
});

describe("what the refusal says", () => {
  it("names the summed step voltage as the step it leaves: 13200 V over 11 steps", () => {
    const said = pick("--oil --structure compound --iu 300 --ust 1210 --um 40.5 --conn Y --pm 11").errors?.join(" ");
    expect(said).toContain("1200 V");
  });
  it("an off-circuit earth withstand above the table is named, not a lower class", () => {
    const said = pick("--octc --structure drum --series VIII --iu 800 --um 40.5 --phases II --pos 2 --earth-li 201").errors?.join(" ");
    expect(said).toContain("201 kV");
    expect(said).toContain("200 kV");
  });
  it("a CMD current without a short-circuit figure does not stand in for a weaker one", () => {
    const at = (shortKa: number) => selectOltc({
      mounting: "in_tank", medium: "oil", preferVacuum: false, phases: "I", connection: "Y", throughCurrentA: 1100,
      umKv: 126, stepVoltageV: 1000, regulation: "reversing", plusMinusSteps: 8, shortKa, mdu: "none",
    }).results.map((r) => r.model);
    expect(at(15).some((m) => m.startsWith("CMDI-1200"))).toBe(false);
    expect(at(11).some((m) => m.startsWith("CMDI-1200"))).toBe(true);
  });
});

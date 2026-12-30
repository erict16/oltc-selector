import { describe, expect, it } from "vitest";
import { runCli } from "./cli";
import { reviewDuty } from "./dutyReview";
import { selectOltc } from "./engine";
import { SERIES } from "./catalog";

/**
 * HWV, the on-tank vacuum switch, at the edges of its brochure (HWV brochure
 * Tables 1 to 3): what is tested, the duty, the type it must give ("-" none).
 */
const CASES: Array<[string, string, string]> = [
  ["400 A at the full 1200 kVA", "--iu 400 --ust 3000 --um 72.5 --conn Y", "HWVIII-400Y/72.5-10193W"],
  ["400 A, just over that", "--iu 400 --ust 3005 --um 72.5 --conn Y", "HWVIII-800Y/72.5-10193W"],
  ["3300 V, 363 A = 1198 kVA", "--iu 363 --ust 3300 --um 72.5 --conn Y", "HWVIII-400Y/72.5-10193W"],
  ["3301 V", "--iu 100 --ust 3301 --um 72.5 --conn Y", "-"],
  ["401 A", "--iu 401 --ust 1000 --um 72.5 --conn Y", "HWVIII-800Y/72.5-10193W"],
  ["800 A at 2750 V", "--iu 800 --ust 2750 --um 72.5 --conn Y", "HWVIII-800Y/72.5-10193W"],
  ["800 A at 2760 V", "--iu 800 --ust 2760 --um 72.5 --conn Y", "HWVIII-1000Y/72.5-10193W"],
  ["1000 A at 2600 V", "--iu 1000 --ust 2600 --um 72.5 --conn Y", "HWVIII-1000Y/72.5-10193W"],
  ["1000 A at 2610 V", "--iu 1000 --ust 2610 --um 72.5 --conn Y", "-"],
  ["1001 A", "--iu 1001 --ust 1000 --um 72.5 --conn Y", "-"],
  ["17.5 kV delta", "--iu 300 --ust 300 --um 17.5 --conn D", "HWVIII-400D/17.5-10193W"],
  ["24 kV goes up a class", "--iu 300 --ust 300 --um 24 --conn D", "HWVIII-400D/40.5-10193W"],
  ["72.5 kV delta, 1000 A", "--iu 1000 --ust 1000 --um 72.5 --conn D", "HWVIII-1000D/72.5-10193W"],
  ["126 kV", "--iu 300 --ust 1000 --um 126 --conn Y", "-"],
  ["linear 18", "--iu 300 --ust 500 --um 40.5 --conn Y --reg 0 --pos 18", "HWVIII-400Y/40.5-18180"],
  ["linear 19", "--iu 300 --ust 500 --um 40.5 --conn Y --reg 0 --pos 19", "-"],
  ["±3", "--iu 300 --ust 500 --um 40.5 --conn Y --pm 3", "HWVIII-400Y/40.5-10071W"],
  ["±17", "--iu 300 --ust 500 --um 40.5 --conn Y --pm 17", "HWVIII-400Y/40.5-18351W"],
  ["±18", "--iu 300 --ust 500 --um 40.5 --conn Y --pm 18", "-"],
  ["single-phase 1000 A", "--iu 1000 --ust 1000 --um 40.5 --phases I", "HWVI-1000/40.5-10193W"],
  ["earth 250/90 at 40.5", "--iu 300 --ust 500 --um 40.5 --conn Y --earth-li 250 --earth-ac 90", "HWVIII-400Y/40.5-10193W"],
  ["earth LI 351", "--iu 300 --ust 500 --um 72.5 --conn Y --earth-li 351", "-"],
  ["a 136 LI at 40.5", "--iu 300 --ust 500 --um 40.5 --conn Y --across-li 136", "HWVIII-400Y/72.5-10193W"],
  ["a 266 LI", "--iu 300 --ust 500 --um 72.5 --conn Y --across-li 266", "-"],
  ["b 200/80, delta 40.5", "--iu 300 --ust 500 --um 40.5 --conn D --b-li 200 --b-ac 80", "HWVIII-400D/40.5-10193W"],
  ["b 200/80, star 40.5", "--iu 300 --ust 500 --um 40.5 --conn Y --b-li 200 --b-ac 50", "HWVIII-400Y/72.5-10193W"],
  ["a1 151 LI", "--iu 300 --ust 500 --um 72.5 --conn Y --a1-li 151", "-"],
  ["short circuit 8.1 kA", "--iu 300 --ust 500 --um 72.5 --conn Y --sc-ka 8.1", "HWVIII-1000Y/72.5-10193W"],
  ["short circuit 12.1 kA", "--iu 450 --ust 500 --um 72.5 --conn Y --sc-ka 12.1", "-"],
  ["oil arcing on the tank side", "--iu 300 --ust 500 --um 72.5 --conn Y --oil", "-"],
];

function pick(flags: string): string {
  let out = "";
  const io = { stdout: (s: string) => { out += s; }, stderr: () => {} };
  runCli([...flags.split(" "), "--mount", "on-tank", "--naming", "export", "--json"], io);
  return JSON.parse(out).modelExport ?? "-";
}

describe("HWV at the edges of its brochure", () => {
  it.each(CASES)("%s: %s", (_, flags, type) => {
    expect(pick(flags)).toBe(type);
  });
});

describe("HWDK is a vacuum switch (leaflet: 外挂电抗式真空有载分接开关)", () => {
  const duty = {
    throughCurrentA: 1200, umKv: 40.5, stepVoltageV: 1000, connection: "Y" as const, phases: "I" as const,
    regulation: "reversing" as const, plusMinusSteps: 8,
  };
  it("is held as vacuum and offered for the reactor mounting only", () => {
    expect(SERIES.find((s) => s.id === "hwdk")).toMatchObject({ vacuum: true, medium: "oil_vacuum", mounting: ["reactor"] });
    for (const vacuum of [true, false]) {
      const input = { ...duty, mounting: "reactor" as const, medium: vacuum ? "oil_vacuum" as const : "oil" as const, preferVacuum: vacuum };
      const type = selectOltc(input).results[0].model;
      expect(type).toBe("HWDKI-1500/40.5-17");
      expect(reviewDuty(input, type, "zh")?.status).not.toBe("outside");
    }
  });
  it("does not stand in for an on-tank duty HWV cannot take, and oil there says why", () => {
    const onTank = { ...duty, mounting: "on_tank" as const };
    expect(selectOltc({ ...onTank, medium: "oil_vacuum", preferVacuum: true }).ok).toBe(false);
    expect(selectOltc({ ...onTank, medium: "oil", preferVacuum: false }).errorsZh[0]).toContain("箱外没有油灭弧的型号");
  });
});

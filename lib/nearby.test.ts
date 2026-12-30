import { describe, expect, it } from "vitest";
import { webHashFromArgv } from "./cliToForm";
import { selectOltc } from "./engine";
import { decodeForm } from "./formUrl";
import { patchInput, setMounting, setVoltageKv } from "./formEdits";
import { INITIAL_FORM, formSelectInput, pickPhases, type FormState } from "./formState";
import { nearbyTypes } from "./nearby";

const job = (transformerMva: number, kv: number): FormState => ({ ...setVoltageKv(INITIAL_FORM, kv), transformerMva });
const run = (f: FormState) => {
  const s = formSelectInput(f);
  if (!s.ok) throw new Error("not sized");
  return selectOltc(s.input);
};

describe("one change that gives a type", () => {
  it("lets go of a construction that is too small, and the change does what it says", () => {
    const f = patchInput(job(300, 110), "preferStructure", "compound");
    expect(run(f).ok).toBe(false);
    const ways = nearbyTypes(f, "zh");
    expect(ways.map((w) => w.label)).toContain("specStructure");
    for (const w of ways) expect(run(w.form).results[0]?.model).toBe(w.model.model);
  });
  it("goes from two-phase units to one three-phase set, and from on the tank to inside", () => {
    expect(nearbyTypes(pickPhases(job(100, 22), "II"), "zh").map((w) => [w.label, w.value])).toContainEqual(["phases", "III"]);
    expect(nearbyTypes(setMounting(job(200, 110), "on_tank"), "zh").map((w) => [w.label, w.value])).toContainEqual(["mounting", "mountIn"]);
  });
  it("offers nothing when no switch carries the current, and says how far off it is", () => {
    const f = job(180, 22);
    expect(nearbyTypes(f, "zh")).toEqual([]);
    expect(run(f).limits?.current).toBe(3600);
  });
  it("never lowers the safety factor or a stated withstand", () => {
    const k: FormState = { ...job(500, 110), safetyK: 1.5 };
    for (const w of nearbyTypes(k, "zh")) expect(w.form.safetyK).toBe(1.5);
    const bil = patchInput(job(63, 110), "bilKv", 1300);
    expect(nearbyTypes(bil, "zh")).toEqual([]);
  });
  it("keeps a stated contact where it can, and names the new one where it cannot", () => {
    const drum = (series: string, pos: string) => decodeForm(webHashFromArgv(
      `--octc --iu 200 --um 40.5 --conn Y --phases III --earth-li 200 --earth-ac 85 --structure drum --series ${series} --contact 6x5A --pos ${pos}`.split(" "))).form;
    const kept = nearbyTypes(drum("IV", "5"), "zh").find((n) => n.label === "specStructure")!;
    expect([kept.model.model, kept.contact]).toEqual(["WSLIV-600Y/72.5-6x5A", undefined]);
    const gone = nearbyTypes(drum("V", "6"), "zh").find((n) => n.label === "specStructure")!;
    expect([gone.model.model, gone.contact]).toEqual(["WSLV-600Y/72.5-7x6D", "7x6D"]);
  });
});

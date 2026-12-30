import { describe, expect, it } from "vitest";
import { runCli } from "./cli";
import { webHashFromArgv } from "./cliToForm";
import { selectOltc } from "./engine";
import { formSelectInput } from "./formState";
import { decodeForm } from "./formUrl";
import { argvOf, WEAK_SPOTS } from "./weakSpots.cases";

for (const { group, cases } of WEAK_SPOTS) {
  describe(group, () => {
    it.each(cases)("$id $why", (c) => {
      let out = "";
      runCli([...argvOf(c), "--json"], { stdout: (s) => { out += s; }, stderr: () => {} });
      const r = JSON.parse(out) as { ok: boolean; modelExport?: string | null; cautions?: string[] };
      expect(r.modelExport ?? null).toBe(c.want);
      const notes = (r.cautions ?? []).join("\n");
      if (c.note) expect(notes).toMatch(c.note);
      if (c.quiet) expect(notes).not.toContain("须厂家技术评审");
    });
  });
}

describe("the page's form gives the same types", () => {
  it.each(WEAK_SPOTS.flatMap((g) => g.cases))("$id", (c) => {
    const form = formSelectInput(decodeForm(webHashFromArgv(argvOf(c))).form);
    const model = form.ok ? selectOltc(form.input, true).results[0]?.model : undefined;
    expect(model ?? null).toBe(c.want);
  });
});

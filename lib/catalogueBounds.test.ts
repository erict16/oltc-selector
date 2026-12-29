/** #166–#172: what the brochures do not give is not recommended, and what the user did not say is not made up. */
import { describe, expect, it } from "vitest";
import { runCli } from "./cli";
import { decodeForm } from "./formUrl";
import { formSelectInput } from "./formState";
import { runSelect } from "./mcp";

const pick = (a: Parameters<typeof runSelect>[0]) =>
  runSelect({ naming: "export", lang: "zh", ...a }) as {
    ok: boolean; model: string | null; status?: string; alts: string[]; errors?: string[]; cautions: string[];
    review?: { checks: { key: string }[]; ratingUnverified?: boolean };
  };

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
    expect(text.out.split("\n")[0]).toBe("订货表的 – A / 300 V 与计算值 145.8 A / 793.9 V 对不上，请核对接线图和分接表。");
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

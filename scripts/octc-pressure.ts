import { runSelect, explainType, type SelectArgs } from "../lib/mcp";
import { listRowExists } from "../lib/listIndex";
import { parseTypeString } from "../lib/parseType";
import { writeFileSync } from "node:fs";
const failures: unknown[] = [];
let total = 0,
  answers = 0,
  models = 0;
const b = new Map([
  [12, 75],
  [40.5, 200],
  [72.5, 325],
  [126, 550],
]);
function trial(a: SelectArgs, required?: boolean) {
  const d = { octc: true, lang: "zh", ...a } as SelectArgs;
  const r = runSelect(d);
  total++;
  const failed = (why: string, t?: string) => failures.push({ d, why, t, model: r.model, errors: r.errors });
  if (required !== undefined && !!r.model !== required) failed("availability");
  if (!r.model || r.status === "outside") return;
  answers++;
  for (const t of [r.model, ...((r.alts as string[]) ?? [])] as string[]) {
    models++;
    const p = parseTypeString(t);
    if (!p) {
      failed("parse", t);
      continue;
    }
    const { family: f, currentA: i, umKv: u, tapCode: c, selectorSize: s, phases: w, unitCount: k } = p;
    if (i < a.iu! || u < a.um! || Number(c.split("x")[1]) < (a.pos ?? 0) || (a.series && a.series !== w))
      failed("duty", t);
    const phases = f === "WLG" ? 2 : f === "WSL" || f === "WSG" ? 3 : 1;
    if (phases * k !== (a.phases ?? "III").length || (phases > 1 && k !== 1)) failed("phase", t);
    if (
      f === "WSG" &&
      (i > 1000 ||
        s !== "A" ||
        !b.has(u) ||
        !({ II: ["4x5", "5x7"], IV: ["5x5"], V: ["6x5"] } as Record<string, string[]>)[w]?.includes(c))
    )
      failed("WSG", t);
    if (
      f.endsWith("L") &&
      (!"ABDE".includes(s) ||
        !s ||
        // At 12 kV the list has B cages to 11 positions, up to 1000 A.
        (+c.split("x")[1]! > 5 && ["A", "B"].includes(s) && w !== "VII" &&
          !(s === "B" && u === 12 && listRowExists(t.replace(/^WDL([IV]+-\d+)/, "WSL$1Y")))) ||
        (s === "A" && i > 800))
    )
      failed("cage", t);
    if (f.endsWith("G") && phases > 1 && (a.b_li ?? 0) > (b.get(u) ?? 0)) failed("b", t);
    if (a.contact && /[ABCDE]$/.test(a.contact) && s !== a.contact.at(-1)) failed("suffix", t);
    const e = explainType(t, "zh", d);
    if (
      !e.exists ||
      (e.review as { status?: string })?.status === "outside" ||
      e.wiring !== w ||
      e.phases !== "I".repeat(phases)
    )
      failed("review", t);
  }
}
for (const structure of ["drum", "cage"] as const)
  for (const phases of ["I", "II", "III"] as const)
    for (const conn of ["Y", "D"] as const)
      for (const series of ["II", "IV", "V", "VI", "VII", "VIII"] as const)
        for (const um of [12, 40.5, 72.5, 126, 170, 252, 363])
          for (const iu of [250, 350, 600, 800, 801, 1000, 1001, 1250, 1600, 2000, 4000, 6000, 6001])
            for (const pos of ["VI", "VIII"].includes(series) ? [2, 3] : [5, 6, 7, 9, 11, 12, 17, 18])
              trial({ structure, phases, conn, series, um, iu, pos });
for (const um of b.keys())
  for (const conn of ["Y", "D"] as const)
    for (const series of ["II", "IV", "V"] as const)
      for (const base of [250, 300, 400, 500, 600, 800, 1000])
        for (const delta of [-0.01, 0, 0.01])
          for (const offset of [-1, 0, 1]) {
            const d = {
              structure: "drum",
              um,
              conn,
              series,
              iu: base + delta,
              pos: 5,
              b_li: b.get(um)! + offset,
            } as const;
            trial(d, conn === "D" ? d.iu <= 1000 && d.b_li <= 550 : undefined);
          }
for (const contact of ["5x5A", "5x5B", "5x5C", "5x5D", "5x5E"])
  for (const conn of ["Y", "D"] as const)
    for (const um of b.keys()) trial({ structure: "drum", iu: 800, um, conn, contact, series: "IV", pos: 5 });
for (const b_li of [199, 200, 201])
  for (const b_ac of [84, 85, 86])
    for (const phases of ["I", "II", "III"] as const)
      trial(
        { structure: "drum", iu: 800, um: 40.5, conn: "Y", series: "VIII", pos: 2, phases, b_li, b_ac },
        phases === "II" && b_li <= 200 && b_ac <= 85,
      );
const summary = { total, answers, models, failed: failures.length };
console.log(summary);
if (process.argv[2])
  writeFileSync(process.argv[2], JSON.stringify({ summary, failures }, null, 2), { flag: "wx" });
if (failures.length) process.exitCode = 1;

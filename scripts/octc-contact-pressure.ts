import { type SelectArgs, runSelect, explainType, selectionPanelHash, readSelectorPanel } from "../lib/mcp";
import { parseTypeString } from "../lib/parseType";
import { writeFileSync } from "node:fs";
const issues: unknown[] = [];
let count = 0,
  got = 0,
  panels = 0,
  rev = 0;
for (const structure of ["auto", "cage", "drum"])
  for (const phases of ["I", "II", "III"])
    for (const conn of ["Y", "D"])
      for (const series of [undefined, "II", "IV", "V", "VI", "VII", "VIII"])
        for (const contact of [
          "6x5",
          "6x5B",
          "3x2",
          "4x2A",
          "5x2",
          "12x2",
          "6x2",
          "5x5A",
          "4x5A",
          "5x7A",
          "5x4",
          "4x3",
          "12x12",
          "12x11B",
          "12x11D",
          "18x17E",
          "7x6A",
          "7x6B",
          "12x7D",
        ])
          for (const um of [12, 40.5, 72.5, 126, 252]) {
            const a = { lang: "zh", octc: true, iu: 600, um, conn, structure, phases, series, contact } as SelectArgs;
            const r = runSelect(a);
            count++;
            if (!r.model || !r.ok) continue;
            got++;
            const note = (why: string, t?: string) => issues.push({ a, why, t, m: r.model });
            const web = selectionPanelHash(a, r);
            if (!web) note("noPanel");
            else {
              panels++;
              const panel = readSelectorPanel({ web });
              if (panel.status !== r.status) note("panelReview");
            }
            for (const t of [String(r.model), ...(r.alts as string[] ?? [])]) {
              const p = parseTypeString(t)!;
              const e = explainType(t, "zh", a) as {exists: boolean; review?: {status:string}};
              rev++;
              if (!e.exists || e.review?.status === "outside") note("reject", t);
              if (contact.match(/[ABCDE]$/) && !t.endsWith(contact.slice(-1))) note("suffix", t);
              if (p.family.endsWith("L")) {
                if (
                  (p.phases === "VIII" && !["5x2", "12x2"].includes(p.tapCode)) ||
                  (p.phases !== "VIII" && p.phases !== "VI" && p.tapCode.endsWith("x2"))
                )
                  note("incompatible", t);
                if (p.tapCode === "12x12" && p.phases !== "VII") note("12x12", t);
                if (p.tapCode === "12x7" && p.phases !== "IV") note("12x7", t);
              }
            }
          }
if (process.argv[2])
  writeFileSync(process.argv[2], JSON.stringify({ count, got, panels, rev, issues }), { flag: "wx" });
console.log(count, got, panels, rev, issues.length);

if (issues.length) process.exitCode = 1;

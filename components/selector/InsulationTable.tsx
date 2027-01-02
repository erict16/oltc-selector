import { internalInsulation, SIZE_ORDER } from "@/lib/catalog";
import { t, type Lang } from "@/lib/i18n";
import { distances, type InsulationRows } from "@/lib/insulationReview";
import type { ModelResult, SelectInput } from "@/lib/types";
import { distanceName, insulationText } from "./insulationText";

type Row = InsulationRows[number];
/** What a row reports when its two tests differ: the one the user must act on. */
const WORST: Row["state"][] = ["fail", "unverified", "missing", "inapplicable", "pass"];

/**
 * What is asked for against what the switch holds, in one place (2027-01-02
 * Eric): to earth and across the tap winding always, the others once a value
 * is typed. `systemUm` is the class the switch's place asks for when its own
 * is lower; the row then says so and never 满足.
 */
export function InsulationTable({ lang, rows, model, input, systemUm }: {
  lang: Lang; rows: InsulationRows; model: ModelResult; input: SelectInput; systemUm?: number;
}) {
  const tx = insulationText(lang);
  const shown = distances.flatMap(({ id }) => {
    const tests = rows.filter(r => r.id === id);
    const always = (id === "earth" || id === "a") && tests.some(r => r.limit);
    return always || tests.some(r => r.required) ? [{ id, tests }] : [];
  });
  if (!shown.length) return null;

  const name = (test: Row["test"]) => t(lang, test === "LI" ? "insulLi" : "insulAc");
  const verdict = (id: string, tests: Row[]) => {
    if (id === "earth" && systemUm) return { state: "fail", text: tx.needs.replace("{um}", String(systemUm)) };
    // Nothing asked for: the switch's own figures stand alone.
    if (!tests.some(r => r.required)) return { state: "missing", text: "" };
    const worst = [...tests].sort((a, b) => WORST.indexOf(a.state) - WORST.indexOf(b.state))[0]!;
    const same = tests.every(r => r.state === worst.state);
    return { state: worst.state, text: same ? tx[worst.state] : name(worst.test) + (lang === "zh" ? "" : " ") + tx[worst.state] };
  };

  const grade = model.selectorSize;
  const previous = input.dutyKind !== "octc" && SIZE_ORDER[SIZE_ORDER.indexOf(grade) - 1];
  const lower = previous && internalInsulation(model.seriesId, previous);
  // The distances the next grade down would not cover.
  const raising = lower ? shown.filter(({ id, tests }) => id !== "earth" && id !== "a1" && tests.some(r => {
    const limit = lower[`${id}_${r.test === "LI" ? "li" : "pf"}`];
    return r.required && r.state === "pass" && limit && r.required > limit;
  })).map(p => distanceName(lang, p.id)) : [];

  return <div className="insulation-table">
    <table>
      <thead><tr><th scope="col">{tx.title}</th>
        <th scope="col">{name("LI")}</th><th scope="col">{name("AC")}</th><td /></tr></thead>
      <tbody>{shown.map(({ id, tests }) => {
        const { state, text } = verdict(id, tests);
        return <tr key={id} data-row={id} data-state={state}>
          <th scope="row">{distanceName(lang, id)}{id === "earth" ? null : <> <i>{id}</i></>}</th>
          {tests.map(r => <td key={r.test} data-state={r.state}><b>{r.required ?? "—"}</b> / {r.limit ?? "—"}</td>)}
          <td>{text}</td>
        </tr>;
      })}</tbody>
    </table>
    {raising.length > 0 && <p>{lang === "zh"
      ? `${raising.join("、")}的要求高于 ${previous} 级，所以用 ${grade} 级。`
      : `${raising.join(", ")} · ${tx.required} > ${previous} → ${t(lang, "selectorGradeShort")} ${grade}`}</p>}
  </div>;
}

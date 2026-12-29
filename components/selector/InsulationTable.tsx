import { ChevronDownIcon } from "@heroicons/react/24/outline";
import { internalInsulation, SIZE_ORDER } from "@/lib/catalog";
import { t, type Lang } from "@/lib/i18n";
import { distances, type InsulationRows } from "@/lib/insulationReview";
import type { ModelResult, SelectInput } from "@/lib/types";
import { insulationText } from "./insulationText";

type Row = InsulationRows[number];
/** What a row reports when its two tests differ: the one the user must act on. */
const WORST: Row["state"][] = ["fail", "unverified", "missing", "inapplicable", "pass"];

/** Required against rated, one row per distance as the form has them. Only distances the user filled in. */
export function InsulationTable({ lang, rows, model, input, earthUm }: {
  lang: Lang; rows: InsulationRows; model: ModelResult; input: SelectInput; earthUm: number;
}) {
  const tx = insulationText(lang);
  const pairs = distances.flatMap(({ id, label }) => {
    const tests = rows.filter(r => r.id === id);
    return tests.some(r => r.required) ? [{ id, label, tests }] : [];
  });
  if (!pairs.length) return null;

  const name = (test: Row["test"]) => t(lang, test === "LI" ? "insulLi" : "insulAc");
  const verdict = (tests: Row[]) => {
    const worst = [...tests].sort((a, b) => WORST.indexOf(a.state) - WORST.indexOf(b.state))[0]!;
    const same = tests.every(r => r.state === worst.state);
    return { state: worst.state, text: same ? tx[worst.state] : name(worst.test) + (lang === "zh" ? "" : " · ") + tx[worst.state] };
  };

  const grade = model.selectorSize;
  const previous = input.dutyKind !== "octc" && SIZE_ORDER[SIZE_ORDER.indexOf(grade) - 1];
  const lower = previous && internalInsulation(model.seriesId, previous);
  // The distances the next grade down would not cover.
  const raising = lower ? pairs.filter(({ id, tests }) => id !== "earth" && id !== "a1" && tests.some(r => {
    const limit = lower[`${id}_${r.test === "LI" ? "li" : "pf"}`];
    return r.required && r.state === "pass" && limit && r.required > limit;
  })).map(p => p.id) : [];
  const manual = input.selectorSize && input.selectorSize !== "auto" ? input.selectorSize : null;
  const notes = [
    earthUm > 0 && `${t(lang, "switchUm")} · ${tx.manual} ≥ ${earthUm} kV`,
    grade && input.dutyKind !== "octc" && manual && `${t(lang, "selectorGradeShort")} · ${tx.manual} ≥ ${manual}`,
    raising.length > 0 && (lang === "zh"
      ? `${raising.join("、")} 要求超过 ${previous} 级耐压，选用 ${grade} 级。`
      : `${raising.join(", ")} · ${tx.required} > ${previous} → ${t(lang, "selectorGradeShort")} ${grade}`),
  ].filter(Boolean);

  return <details className="insulation-table">
    <summary>{tx.title} (kV)<ChevronDownIcon aria-hidden width={16} height={16} /></summary>
    <div>
      {notes.map(line => <p key={String(line)}>{line}</p>)}
      <table>
        <thead><tr><th scope="col">{tx.required} / {tx.rating}</th>
          <th scope="col">{name("LI")}</th><th scope="col">{name("AC")}</th><th scope="col">{tx.result}</th></tr></thead>
        <tbody>{pairs.map(({ id, label, tests }) => {
          const { state, text } = verdict(tests);
          return <tr key={id} data-state={state}>
            <th scope="row">{t(lang, label)}</th>
            {tests.map(r => <td key={r.test} data-state={r.state}><b>{r.required ?? "—"}</b> / {r.limit ?? "—"}</td>)}
            <td>{text}</td>
          </tr>;
        })}</tbody>
      </table>
    </div>
  </details>;
}

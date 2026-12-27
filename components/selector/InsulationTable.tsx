import { ChevronDownIcon } from "@heroicons/react/24/outline";
import { internalInsulation, SIZE_ORDER } from "@/lib/catalog";
import { t, type Lang } from "@/lib/i18n";
import type { InsulationRows } from "@/lib/insulationReview";
import type { ModelResult, SelectInput } from "@/lib/types";
import { insulationText } from "./insulationText";

export function InsulationTable({ lang, rows, model, input, earthUm }: {
  lang: Lang; rows: InsulationRows; model: ModelResult; input: SelectInput; earthUm: number;
}) {
  const tx = insulationText(lang);
  const grade = model.selectorSize;
  const previous = input.dutyKind !== "octc" && SIZE_ORDER[SIZE_ORDER.indexOf(grade) - 1];
  const lower = previous && internalInsulation(model.seriesId, previous);
  const active = rows.filter(r => r.id === "earth" || r.id === "a" ||
    rows.some(other => other.id === r.id && other.required));
  if (!rows.some(r => r.required)) return null;
  const reason = lower && active.flatMap(r => {
    if (!r.required || r.state !== "pass" || r.id === "earth" || r.id === "a1") return [];
    const limit = lower[`${r.id}_${r.test === "LI" ? "li" : "pf"}`];
    if (!limit || r.required <= limit) return [];
    return [lang === "zh"
      ? `${r.id} ${r.test === "LI" ? tx.li : tx.ac}要求 ${r.required} kV，超过 ${previous} 级的 ${limit} kV，选用 ${grade} 级。`
      : `${r.id} ${r.test} · ${tx.required} ${r.required} kV > ${previous} (${limit} kV) · ${t(lang, "selectorGradeShort")} ${grade}`];
  });
  const manual = input.selectorSize && input.selectorSize !== "auto" ? input.selectorSize : null;
  return <details className="insulation-table">
    <summary>{tx.title} (kV)<ChevronDownIcon aria-hidden width={16} height={16} /></summary>
    <p>{t(lang, "switchUm")} · {earthUm ? tx.manual + " ≥ " + earthUm + " kV · " : tx.auto + " · "}{model.umKv} kV</p>
    {grade && input.dutyKind !== "octc" && <p>{t(lang, "selectorGradeShort")} · {manual ? tx.manual + " ≥ " + manual + " · " : tx.auto + " · "}{grade}</p>}
    {reason && reason.map(line => <p key={line}>{line}</p>)}
    <table>
      <thead><tr><th>{tx.item}</th><th>{tx.required}</th><th>{tx.rating}</th><th>{tx.result}</th></tr></thead>
      <tbody>{active.map(r =>
        <tr key={r.id + r.test} data-state={r.state}>
          <th scope="row">{r.id === "earth" ? tx.earth : r.id} {r.test}</th>
          <td>{r.required ?? "—"}</td><td>{r.limit ?? "—"}</td><td>{tx[r.state]}</td>
        </tr>)}</tbody>
    </table>
  </details>;
}

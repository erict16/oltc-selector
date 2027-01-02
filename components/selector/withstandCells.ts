import { internalInsulation, SIZE_ORDER } from "@/lib/catalog";
import { t, type Lang } from "@/lib/i18n";
import { distances, type InsulationRows } from "@/lib/insulationReview";
import type { ModelResult } from "@/lib/types";
import { distanceName, insulationText } from "./insulationText";

export type WithstandCell = {
  key: string;
  label: string;
  /** What the switch holds. */
  value: string;
  /** What was asked for, and in a word where it is not held. */
  need: string;
  state: InsulationRows[number]["state"];
  /** The class the switch's place asks for, when its own is lower. */
  note?: string;
};

/**
 * The withstands among the type's own data, one cell a test: what the switch
 * holds, and small behind it what was asked for (2027-01-02 Eric: 都放到上面去,
 * 下面框框的地方去掉). To earth and across the tap winding always, the others
 * once a value is typed.
 */
export function withstandCells(lang: Lang, rows: InsulationRows, systemUm?: number): WithstandCell[] {
  const tx = insulationText(lang), zh = lang === "zh";
  return distances.flatMap(({ id }) => {
    const tests = rows.filter((r) => r.id === id);
    const always = (id === "earth" || id === "a") && tests.some((r) => r.limit);
    if (!always && !tests.some((r) => r.required)) return [];
    return tests.map((r, i) => {
      const low = id === "earth" && !!systemUm;
      const word = r.state === "pass" || r.state === "missing" ? "" : tx[r.state];
      return {
        key: `${id}_${r.test}`,
        label: distanceName(lang, id) + (zh ? "" : " · ") + (r.test === "LI" ? tx.li : tx.ac),
        value: r.limit ? `${r.limit}\u00a0kV` : "—",
        need: `${tx.required}\u00a0${r.required || "—"}${word ? (zh ? "，" : " · ") + word : ""}`,
        state: low && r.required ? "fail" : r.state,
        ...(low && i === 0 ? { note: tx.needs.replace("{um}", String(systemUm)) } : {}),
      };
    });
  });
}

/** Why the grade is not the one below: the distances that one would not hold. */
export function gradeReason(lang: Lang, rows: InsulationRows, model: ModelResult): string | null {
  const grade = model.selectorSize;
  const previous = SIZE_ORDER[SIZE_ORDER.indexOf(grade) - 1];
  const lower = previous && internalInsulation(model.seriesId, previous);
  if (!lower) return null;
  const names = distances.filter(({ id }) => id !== "earth" && id !== "a1" && rows.some((r) => {
    const limit = lower[`${id}_${r.test === "LI" ? "li" : "pf"}`];
    return r.id === id && r.required && r.state === "pass" && limit && r.required > limit;
  })).map((d) => distanceName(lang, d.id));
  if (!names.length) return null;
  return lang === "zh"
    ? `${names.join("、")}的要求高于 ${previous} 级，所以用 ${grade} 级。`
    : `${names.join(", ")} · ${insulationText(lang).required} > ${previous} → ${t(lang, "selectorGradeShort")} ${grade}`;
}

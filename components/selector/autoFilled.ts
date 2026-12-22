import type { DutyBasis } from "@/lib/transformer";
import type { reviewDuty } from "@/lib/dutyReview";
import { parseTypeString } from "@/lib/parseType";
import { supportsSelectorGrade, type FormState } from "@/lib/formState";
import type { Lang } from "@/lib/types";

const TEXT: Record<Lang, { um: string; grade: string }> = {
  zh: { um: "未填开关对地绝缘，已自动按开关设备电压 {um} kV 选。", grade: "未填绕组绝缘水平，选择器等级已自动按开关设备电压选 {g} 级。" },
  en: { um: "No earth insulation given: Um {um} kV auto-filled.", grade: "No winding insulation level given: selector grade {g} auto-set from Um {um} kV." },
  vi: { um: "Chưa nhập cách điện với đất: tự điền Um {um} kV.", grade: "Chưa nhập mức cách điện cuộn dây: tự đặt cấp bộ chọn {g} theo Um {um} kV." },
  es: { um: "Sin aislamiento a tierra: Um {um} kV rellenado automáticamente.", grade: "Sin nivel de aislamiento del devanado: selector clase {g} por Um {um} kV." },
  tr: { um: "Toprağa yalıtım girilmedi: Um {um} kV otomatik dolduruldu.", grade: "Sargı yalıtım seviyesi girilmedi: seçici {g} sınıfı Um {um} kV'ye göre seçildi." },
  id: { um: "Isolasi ke tanah belum diisi: Um {um} kV diisi otomatis.", grade: "Level isolasi belitan belum diisi: kelas selector {g} otomatis dari Um {um} kV." },
};

const WITHSTANDS = [
  "acrossTapBilKv", "acrossTapPfKv", "insulBBilKv", "insulBPfKv",
  "insulA1BilKv", "insulA1PfKv", "insulC1BilKv", "insulC1PfKv", "insulC2BilKv", "insulC2PfKv",
] as const;

/** One line per insulation value the page filled in itself, so the user
 *  sees each one was automatic. A caution that already names the Um wins. */
export function autoFilledNotes(
  lang: Lang,
  form: FormState,
  model: string | undefined,
  cautions: string[],
  octc: boolean,
  umKv: number | undefined,
): string[] {
  if (!model) return [];
  const tx = TEXT[lang] ?? TEXT.en;
  const out: string[] = [];
  if (
    form.currentMode === "capacity" &&
    !(form.earthUm > 0) &&
    umKv &&
    !cautions.some((c) => /(Um|开关设备电压)\s?\d/.test(c))
  ) {
    out.push(tx.um.replace("{um}", String(umKv)));
  }
  const input = form.input as unknown as Record<string, number | string | undefined>;
  const stated = WITHSTANDS.some((k) => Number(input[k] ?? 0) > 0);
  const picked = supportsSelectorGrade(form) && (form.input.selectorSize ?? "auto") !== "auto";
  const parsed = parseTypeString(model);
  const grade = parsed?.selectorSize;
  const gradeSaid = cautions.some((c) => /选择器等级|selector grade/i.test(c));
  if (!octc && !stated && !picked && !gradeSaid && grade) out.push(tx.grade.replace("{g}", grade).replace("{um}", String(parsed?.umKv ?? umKv ?? "")));
  return out;
}

const OVERLOAD: Record<Lang, string> = {
  zh: "选型电流接近额定上限，请核对过载电流和持续时间。",
  en: "Current is near the rating. Check the overload current and duration.",
  vi: "Dòng điện gần mức định mức. Hãy kiểm tra dòng quá tải và thời gian quá tải.",
  es: "La corriente se acerca a la nominal. Compruebe la corriente de sobrecarga y su duración.",
  tr: "Akım anma değerine yakın. Aşırı yük akımını ve süresini kontrol edin.",
  id: "Arus mendekati nilai pengenal. Periksa arus beban lebih dan durasinya.",
};

/** Keep the summary beside the rating and the details in the caution list. */
export function dutyReminder(
  lang: Lang,
  review: ReturnType<typeof reviewDuty>,
  form: FormState,
  duty: DutyBasis,
) {
  const eligible = review && review.status !== "outside" && review.status !== "screened";
  const assumedEarth = form.kind === "auto" && form.tapPoint !== "neutral" && duty.umAssumed;
  return {
    show: !!eligible && (review.nearLimit || !!duty.common || assumedEarth),
    overload: eligible && review.nearLimit ? OVERLOAD[lang] : null,
  };
}

import { catalogueUmFromRatedKv } from "@/lib/deriveUm";
import type { DutyBasis } from "@/lib/transformer";
import type { reviewDuty } from "@/lib/dutyReview";
import { parseTypeString } from "@/lib/parseType";
import { supportsSelectorGrade, type FormState } from "@/lib/formState";
import type { Lang } from "@/lib/types";

const TEXT: Record<Lang, { um: string; grade: string }> = {
  zh: { um: "未填开关对地绝缘，已自动按开关设备电压 {um} kV 选。", grade: "未填绕组绝缘水平，选择器等级已自动按开关设备电压选 {g} 级。" },
  en: { um: "Insulation to earth not specified; Um {um} kV selected automatically.", grade: "Winding insulation not specified; selector grade {g} selected automatically from Um {um} kV." },
  vi: { um: "Chưa nhập cách điện với đất; đã tự động chọn Um {um} kV.", grade: "Chưa nhập cách điện cuộn dây; cấp bộ chọn {g} đã tự động chọn theo Um {um} kV." },
  es: { um: "Aislamiento a tierra no indicado; se seleccionó automáticamente Um {um} kV.", grade: "Aislamiento del devanado no indicado; clase del selector {g} seleccionada automáticamente según Um {um} kV." },
  tr: { um: "Toprağa yalıtım belirtilmedi; otomatik olarak Um {um} kV seçildi.", grade: "Sargı yalıtımı belirtilmedi; seçici sınıfı {g}, Um {um} kV'ye göre otomatik seçildi." },
  id: { um: "Isolasi ke tanah tidak diisi; Um {um} kV dipilih otomatis.", grade: "Isolasi belitan tidak diisi; kelas selektor {g} dipilih otomatis berdasarkan Um {um} kV." },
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
  const earthStated = form.earthUm > 0 || (form.input.bilKv ?? 0) > 0 || (form.input.pfKv ?? 0) > 0;
  if (
    form.currentMode === "capacity" &&
    !earthStated &&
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
  const gradeSaid = cautions.some((c) =>
    /选择器等级|selector grade|cấp bộ chọn|clase del selector|seçici sınıfı|kelas selektor/i.test(c),
  );
  if (!octc && !stated && !picked && !gradeSaid && grade) out.push(tx.grade.replace("{g}", grade).replace("{um}", String(parsed?.umKv ?? umKv ?? "")));
  return out;
}

const OVERLOAD: Record<Lang, string> = {
  zh: "选型电流接近额定上限，请核对过载电流和持续时间。",
  en: "Selection current is close to the rated limit; verify overload current and duration.",
  vi: "Dòng điện chọn gần chạm giới hạn định mức; vui lòng kiểm tra dòng quá tải và thời gian duy trì.",
  es: "La corriente de selección se acerca al límite nominal; verifique la corriente de sobrecarga y su duración.",
  tr: "Seçim akımı anma sınırına yakın; aşırı yük akımını ve süresini doğrulayın.",
  id: "Arus pemilihan mendekati batas pengenal; periksa arus beban lebih dan durasinya.",
};

/** Keep the top badge strictly for actionable earth-Um confirmation; engineering
 *  review items (variable flux, overload duration) live in the caution list. */
export function dutyReminder(
  lang: Lang,
  review: ReturnType<typeof reviewDuty>,
  form: FormState,
  duty: DutyBasis,
) {
  const eligible = review && review.status !== "outside" && review.status !== "screened";
  const hvClass = form.hvKv > 0 ? catalogueUmFromRatedKv(form.hvKv) : 0;
  const assumedEarth =
    duty.umAssumed &&
    ((form.kind === "auto" &&
      form.tapPoint !== "neutral" &&
      (!Number.isFinite(hvClass) || duty.umKv < hvClass - 0.01)) ||
      (form.kind === "two_winding" && form.tapPoint === "winding_mid" && duty.umKv > 72.5 + 0.1));
  return {
    show: !!eligible && assumedEarth,
    overload: eligible && review.nearLimit ? OVERLOAD[lang] : null,
  };
}

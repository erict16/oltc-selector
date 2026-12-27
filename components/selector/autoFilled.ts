import { catalogueUmFromRatedKv } from "@/lib/deriveUm";
import type { DutyBasis } from "@/lib/transformer";
import type { reviewDuty } from "@/lib/dutyReview";
import { missingEarth, type InsulationRows } from "@/lib/insulationReview";
import type { ModelResult } from "@/lib/types";
import { supportsSelectorGrade, type FormState } from "@/lib/formState";
import type { Lang } from "@/lib/types";

const TEXT: Record<Lang, { um: string; grade: string }> = {
  zh: { um: "未填开关对地绝缘，已自动按开关设备电压 {um} kV 选。", grade: "选择器等级已自动按开关设备电压选 {g} 级。" },
  en: { um: "Insulation to earth not specified; Um {um} kV selected automatically.", grade: "Selector grade {g} selected automatically from Um {um} kV." },
  vi: { um: "Chưa nhập cách điện với đất; đã tự động chọn Um {um} kV.", grade: "Cấp bộ chọn {g} đã tự động chọn theo Um {um} kV." },
  es: { um: "Aislamiento a tierra no indicado; se seleccionó automáticamente Um {um} kV.", grade: "Clase del selector {g} seleccionada automáticamente según Um {um} kV." },
  tr: { um: "Toprağa yalıtım belirtilmedi; otomatik olarak Um {um} kV seçildi.", grade: "Seçici sınıfı {g}, Um {um} kV'ye göre otomatik seçildi." },
  id: { um: "Isolasi ke tanah tidak diisi; Um {um} kV dipilih otomatis.", grade: "Kelas selektor {g} dipilih otomatis berdasarkan Um {um} kV." },
};

/** Use the actual candidate distances. a1 screens the family but never sets its grade. */
export function autoFilledNotes(
  lang: Lang,
  form: FormState,
  model: ModelResult | null,
  rows: InsulationRows,
  duty: DutyBasis,
): string[] {
  if (!model) return [];
  const tx = TEXT[lang];
  const out: string[] = [];
  const { input } = form;
  // deriveDuty already explains an assumed neutral, junction or mid-winding class.
  if (form.currentMode === "capacity" && !form.earthUm && !input.bilKv && !input.pfKv &&
      !duty.umAssumed && duty.umRule !== "explicit") {
    out.push(tx.um.replace("{um}", String(model.umKv)));
  }
  const stated = rows.some(r => r.id !== "earth" && r.id !== "a1" && r.required && r.state !== "inapplicable");
  const picked = supportsSelectorGrade(form) && (input.selectorSize ?? "auto") !== "auto";
  if (!stated && !picked && model.gradeFromUm) {
    out.push(tx.grade.replace("{g}", model.selectorSize).replace("{um}", String(model.umKv)));
  }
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
    show: !!missingEarth(form.input.bilKv, form.input.pfKv) || (!!eligible && assumedEarth),
    overload: eligible && review.nearLimit ? OVERLOAD[lang] : null,
  };
}

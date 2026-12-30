import type { LinkFault } from "./formUrl";
import { t, type Lang } from "./i18n";
import { withstandFields } from "./insulationReview";

/** The row of the form each part of a link belongs to. A part with no row of its own is not named. */
const ROW: Record<string, string> = {
  mva: "transformerMva", kv: "umWinding", hv: "hvKv", mv: "mvKv", a: "kpiImax", cm: "transformerMva", zk: "impedance",
  sp: "stepPercent", tr: "tapSteps", tp: "tapSteps", tm: "tapSteps", pm: "tapSteps", ps: "tapSteps", pms: "tapSteps", mid: "mid", pt: "tapSteps",
  kd: "kindLabel", su: "transformerPhases", tap: "tapPoint", w: "winding", ar: "autoReg", arl: "autoReg", cn: "winding",
  k: "safetyK", cb: "currentBasis", um: "switchUm", eu: "switchUm", oi: "kpiImax", ou: "ust", sv: "ust",
  dk: "dutyKind", rg: "regulation", ph: "phases", mt: "mounting", md: "arcMode", pv: "arcMode",
  st: "specStructure", sz: "selectorGradeShort", os: "octcSeries", oc: "octcContact", ska: "kpiShort", sks: "kpiShort", skp: "kpiShortPeak",
};
const WITHSTAND: Record<string, (typeof withstandFields)[number]["arg"]> = {
  eli: "earthLi", eac: "earthAc", bil: "acrossLi", pf: "acrossAc", a1li: "a1Li", a1ac: "a1Ac",
  bli: "bLi", bac: "bAc", c1li: "c1Li", c1ac: "c1Ac", c2li: "c2Li", c2ac: "c2Ac",
};

function rowName(lang: Lang, key: string): string | null {
  const arg = WITHSTAND[key];
  if (arg) {
    const place = arg.startsWith("earth") ? t(lang, "insulEarth") : arg.startsWith("across") ? "a" : arg.slice(0, -2);
    return `${place}${lang === "zh" && arg.startsWith("earth") ? "" : " "}${t(lang, arg.endsWith("Li") ? "insulLi" : "insulAc")}`;
  }
  return ROW[key] ? t(lang, ROW[key]) : null;
}

const TEXT: Record<Lang, { unread: string; clash: string; long: string; join: string }> = {
  zh: { unread: "链接里的{rows}无法确定，没有采用，请重新填写。", clash: "链接里的{rows}互相矛盾，整张表都没有采用，请重新填写。", long: "链接太长，读不出来，没有采用，请重新填写。", join: "、" },
  en: { unread: "The link gives no clear value for: {rows}. Fill it in again.", clash: "The link contradicts itself ({rows}), so none of it was used. Fill in the form again.", long: "The link is too long to read, so none of it was used. Fill in the form again.", join: ", " },
  vi: { unread: "Không đọc được giá trị trong liên kết: {rows}. Vui lòng nhập lại.", clash: "Liên kết có dữ liệu mâu thuẫn ({rows}) nên không được dùng. Vui lòng nhập lại.", long: "Liên kết quá dài nên không được dùng. Vui lòng nhập lại.", join: ", " },
  es: { unread: "No se puede leer en el enlace: {rows}. Vuelva a introducirlo.", clash: "El enlace se contradice ({rows}) y no se ha usado. Rellene de nuevo el formulario.", long: "El enlace es demasiado largo y no se ha usado. Rellene de nuevo el formulario.", join: ", " },
  tr: { unread: "Bağlantıda okunamayan değer: {rows}. Lütfen yeniden girin.", clash: "Bağlantıdaki veriler çelişkili ({rows}), hiçbiri kullanılmadı. Formu yeniden doldurun.", long: "Bağlantı çok uzun, kullanılmadı. Formu yeniden doldurun.", join: ", " },
  id: { unread: "Nilai di tautan tidak terbaca: {rows}. Isi kembali.", clash: "Isi tautan saling bertentangan ({rows}) sehingga tidak dipakai. Isi kembali formulir.", long: "Tautan terlalu panjang sehingga tidak dipakai. Isi kembali formulir.", join: ", " },
};

/** One line on what a link got wrong; null when nothing of it matters to the form. */
export function linkFaultNote(lang: Lang, fault: LinkFault | null): string | null {
  if (!fault) return null;
  const rows = [...new Set(fault.keys.map((k) => rowName(lang, k)).filter(Boolean))];
  const tx = TEXT[lang];
  if (fault.long) return tx.long;
  if (!rows.length && !fault.clash) return null;
  return tx[fault.clash ? "clash" : "unread"].replace("{rows}", rows.join(tx.join));
}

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

/** An unreadable furnace or ester mark: the duty was sized as an ordinary transformer. */
const SPECIAL: Record<Lang, Record<"fu" | "est" | "both", string>> = {
  zh: { fu: "链接里是否电炉变读不出来，已按普通变压器选。", est: "链接里是否酯类油读不出来，已按矿物油选。", both: "链接里是否电炉变、酯类油读不出来，已按普通变压器和矿物油选。" },
  en: { fu: "The link does not say clearly whether this is a furnace transformer; an ordinary one was assumed.", est: "The link does not say clearly whether the liquid is an ester; mineral oil was assumed.", both: "The link does not say clearly whether this is a furnace transformer or ester-filled; an ordinary one in mineral oil was assumed." },
  vi: { fu: "Liên kết không nêu rõ có phải máy biến áp lò hay không; đã tính như máy thông thường.", est: "Liên kết không nêu rõ có dùng dầu este hay không; đã tính theo dầu khoáng.", both: "Liên kết không nêu rõ máy biến áp lò hay dầu este; đã tính như máy thông thường dùng dầu khoáng." },
  es: { fu: "El enlace no indica con claridad si es un transformador de horno; se ha tomado uno normal.", est: "El enlace no indica con claridad si el líquido es éster; se ha tomado aceite mineral.", both: "El enlace no indica con claridad si es un transformador de horno o con éster; se ha tomado uno normal en aceite mineral." },
  tr: { fu: "Bağlantıda ocak trafosu olup olmadığı okunamadı; normal trafo kabul edildi.", est: "Bağlantıda sıvının ester olup olmadığı okunamadı; mineral yağ kabul edildi.", both: "Bağlantıda ocak trafosu ve ester bilgisi okunamadı; mineral yağlı normal trafo kabul edildi." },
  id: { fu: "Tautan tidak jelas menyebut transformator tungku; dianggap transformator biasa.", est: "Tautan tidak jelas menyebut cairan ester; dianggap minyak mineral.", both: "Tautan tidak jelas menyebut transformator tungku atau ester; dianggap transformator biasa dengan minyak mineral." },
};

/** One line on what a link got wrong; null when nothing of it matters to the form. */
export function linkFaultNote(lang: Lang, fault: LinkFault | null): string | null {
  if (!fault) return null;
  const rows = [...new Set(fault.keys.map((k) => rowName(lang, k)).filter(Boolean))];
  const tx = TEXT[lang];
  if (fault.long) return tx.long;
  // These two have no row to fill in: say what the type was sized as instead.
  const special = fault.clash ? [] : fault.keys.filter((k) => k === "fu" || k === "est");
  if (special.length) {
    const said = SPECIAL[lang][special.length === 2 ? "both" : (special[0] as "fu" | "est")];
    return rows.length ? `${tx.unread.replace("{rows}", rows.join(tx.join))}${lang === "zh" ? "" : " "}${said}` : said;
  }
  if (!rows.length && !fault.clash) return null;
  return tx[fault.clash ? "clash" : "unread"].replace("{rows}", rows.join(tx.join));
}

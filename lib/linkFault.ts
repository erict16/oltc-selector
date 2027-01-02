import { applicationOf } from "./formState";
import type { LinkFault } from "./formUrl";
import { t, type Lang } from "./i18n";
import { withstandFields } from "./insulationReview";

/** The row of the form each part of a link belongs to. A part with no row of its own is not named. */
const ROW: Record<string, string> = {
  mva: "transformerMva", kv: "umWinding", hv: "hvKv", mv: "mvKv", a: "kpiImax", cm: "transformerMva", zk: "impedance",
  sp: "stepPercent", tr: "tapSteps", tp: "tapSteps", tm: "tapSteps", pm: "tapSteps", ps: "tapSteps", pms: "tapSteps", mid: "mid", pt: "tapSteps",
  kd: "kindLabel", su: "transformerPhases", tap: "tapPoint", w: "winding", ar: "autoReg", arl: "autoReg", cn: "winding",
  k: "safetyK", cb: "currentBasis", um: "switchUm", eu: "switchUm", oi: "kpiImax", mo: "overloadTimes", ou: "ust", sv: "ust",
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

/** The two marks of 变压器用途. */
const APPLICATION = ["fu", "rf"];

/** An unreadable application or ester mark: says what the duty was sized as. */
const SPECIAL: Record<Lang, Record<"fu" | "est" | "both", string>> = {
  zh: { fu: "链接里的变压器用途读不出来，已按电力变选，请核对。", est: "链接里是否酯类油读不出来，已按矿物油选。", both: "链接里的变压器用途和酯类油读不出来，已按电力变和矿物油选，请核对。" },
  en: { fu: "The link gives no clear transformer application; Power was assumed. Check it.", est: "The link does not say clearly whether the liquid is an ester; mineral oil was assumed.", both: "The link gives no clear transformer application or liquid; Power and mineral oil were assumed. Check them." },
  vi: { fu: "Không đọc được ứng dụng máy biến áp trong liên kết; đã chọn Điện lực. Hãy kiểm tra.", est: "Liên kết không nêu rõ có dùng dầu este hay không; đã tính theo dầu khoáng.", both: "Không đọc được ứng dụng máy biến áp và loại dầu trong liên kết; đã chọn Điện lực và dầu khoáng. Hãy kiểm tra." },
  es: { fu: "El enlace no indica con claridad la aplicación del transformador; se ha tomado Potencia. Compruébela.", est: "El enlace no indica con claridad si el líquido es éster; se ha tomado aceite mineral.", both: "El enlace no indica con claridad la aplicación del transformador ni el líquido; se han tomado Potencia y aceite mineral. Compruébelos." },
  tr: { fu: "Bağlantıda trafo uygulaması okunamadı; Güç kabul edildi. Kontrol edin.", est: "Bağlantıda sıvının ester olup olmadığı okunamadı; mineral yağ kabul edildi.", both: "Bağlantıda trafo uygulaması ve sıvı okunamadı; Güç ve mineral yağ kabul edildi. Kontrol edin." },
  id: { fu: "Aplikasi trafo di tautan tidak terbaca; dianggap Daya. Mohon periksa.", est: "Tautan tidak jelas menyebut cairan ester; dianggap minyak mineral.", both: "Aplikasi trafo dan cairannya di tautan tidak terbaca; dianggap Daya dan minyak mineral. Mohon periksa." },
};

/** One line on what a link got wrong; null when nothing of it matters to the form. `special`: 电炉变 or 整流变 is in force now. */
export function linkFaultNote(lang: Lang, fault: LinkFault | null, special = !!fault && applicationOf(fault.form.input) !== "power"): string | null {
  if (!fault) return null;
  // The overload has its row only on 电炉变 and 整流变: on 电力变 it counts nowhere, and is named once its row is there.
  const rows = [...new Set(fault.keys.filter((k) => k !== "mo" || fault.clash || special || APPLICATION.some((x) => fault.keys.includes(x))).map((k) => k === "a" && fault.form.currentBasis === "rated" ? t(lang, "basisRated") : rowName(lang, k)).filter(Boolean))];
  const tx = TEXT[lang];
  if (fault.long) return tx.long;
  // The type was sized as something all the same: say as what.
  const fu = !fault.clash && APPLICATION.some((k) => fault.keys.includes(k)), est = !fault.clash && fault.keys.includes("est");
  // The other mark was read and holds: what could not be read is named, and nothing said of 电力变.
  if (fu && applicationOf(fault.form.input) !== "power") rows.unshift(t(lang, "application"));
  const assumed = fu && applicationOf(fault.form.input) === "power";
  if (assumed || est) {
    const said = SPECIAL[lang][assumed && est ? "both" : assumed ? "fu" : "est"];
    return rows.length ? `${tx.unread.replace("{rows}", rows.join(tx.join))}${lang === "zh" ? "" : " "}${said}` : said;
  }
  if (!rows.length && !fault.clash) return null;
  return tx[fault.clash ? "clash" : "unread"].replace("{rows}", rows.join(tx.join));
}

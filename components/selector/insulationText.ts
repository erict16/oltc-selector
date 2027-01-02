import { t, type Lang } from "@/lib/i18n";
import { distances, missingEarth } from "@/lib/insulationReview";
import type { SelectInput } from "@/lib/types";

const labels = {
  zh: {
    confirm: "待确认", earth: "对地", li: "雷电冲击", ac: "工频耐压",
    title: "耐压要求 / 开关 (kV)", required: "要求", pass: "满足", fail: "不够", missing: "未填",
    unverified: "待核", inapplicable: "不适用", excluded: "这个开关没有这一项，没有核对。", needs: "要 {um} kV 级",
  },
  en: {
    confirm: "Confirm", earth: "Earth", li: "LI", ac: "AC",
    title: "Withstand: required / switch (kV)", required: "Required", pass: "OK", fail: "Too low", missing: "not given",
    unverified: "Verify", inapplicable: "N/A", excluded: "Not applicable to this unit, excluded from checks", needs: "Needs Um {um} kV",
  },
  es: {
    confirm: "Confirmar", earth: "Tierra", li: "LI", ac: "AC",
    title: "Aislamiento: requerido / equipo (kV)", required: "Requisito", pass: "Cumple", fail: "Insuficiente", missing: "sin dato",
    unverified: "Verificar", inapplicable: "No aplica", excluded: "No aplicable a esta unidad, sin verificar", needs: "Requiere Um {um} kV",
  },
  vi: {
    confirm: "Xác nhận", earth: "Đất", li: "LI", ac: "AC",
    title: "Cách điện: yêu cầu / thiết bị (kV)", required: "Yêu cầu", pass: "Đạt", fail: "Không đủ", missing: "chưa nhập",
    unverified: "Cần kiểm tra", inapplicable: "Không áp dụng", excluded: "Không áp dụng cho thiết bị này, không kiểm tra", needs: "Cần Um {um} kV",
  },
  tr: {
    confirm: "Doğrula", earth: "Toprak", li: "LI", ac: "AC",
    title: "Yalıtım: gereken / şalter (kV)", required: "Gereken", pass: "Uygun", fail: "Yetersiz", missing: "girilmedi",
    unverified: "Doğrula", inapplicable: "Geçersiz", excluded: "Bu ünitede geçerli değil, kontrol edilmedi", needs: "Um {um} kV gerekli",
  },
  id: {
    confirm: "Konfirmasi", earth: "Tanah", li: "LI", ac: "AC",
    title: "Isolasi: syarat / sakelar (kV)", required: "Syarat", pass: "Cukup", fail: "Kurang", missing: "kosong",
    unverified: "Periksa", inapplicable: "Tak berlaku", excluded: "Tidak berlaku untuk unit ini, tidak diperiksa", needs: "Perlu Um {um} kV",
  },
} as const;

/** What the switch falls short on, in words that say which rating it is (2027-01-02 Eric: 超限是啥意思). */
const SHORT = {
  zh: { A: "电流超出开关上限", V: "级电压超出开关上限", kVA: "级容量超出开关上限", um: "开关电压等级不够", earth: "对地耐压不够", a: "首末端耐压不够", a1: "触头间耐压不够", b: "相间耐压不够", c: "转换选择器耐压不够", short: "短路能力不够", taps: "档位数不够", other: "型号不适用" },
  en: { A: "Current above rating", V: "Step voltage above rating", kVA: "Step capacity above rating", um: "Voltage class too low", earth: "Earth withstand too low", a: "Across-winding withstand too low", a1: "Contact withstand too low", b: "Phase withstand too low", c: "Change-over withstand too low", short: "Short-circuit rating too low", taps: "Too few positions", other: "Type does not suit" },
  es: { A: "Corriente excedida", V: "Tensión de escalón excedida", kVA: "Potencia de escalón excedida", um: "Clase de tensión insuficiente", earth: "Aislamiento a tierra insuficiente", a: "Aislamiento del devanado insuficiente", a1: "Aislamiento de contactos insuficiente", b: "Aislamiento de fases insuficiente", c: "Aislamiento del preselector insuficiente", short: "Cortocircuito insuficiente", taps: "Faltan posiciones", other: "Tipo no adecuado" },
  vi: { A: "Dòng vượt định mức", V: "Điện áp nấc vượt định mức", kVA: "Công suất nấc vượt định mức", um: "Cấp điện áp không đủ", earth: "Cách điện đất không đủ", a: "Cách điện hai đầu cuộn không đủ", a1: "Cách điện tiếp điểm không đủ", b: "Cách điện pha không đủ", c: "Cách điện bộ đảo cực không đủ", short: "Khả năng ngắn mạch không đủ", taps: "Không đủ số nấc", other: "Loại không phù hợp" },
  tr: { A: "Akım sınırı aşıldı", V: "Kademe gerilimi aşıldı", kVA: "Kademe gücü aşıldı", um: "Gerilim sınıfı yetersiz", earth: "Toprak yalıtımı yetersiz", a: "Sargı uçları yalıtımı yetersiz", a1: "Kontak yalıtımı yetersiz", b: "Faz yalıtımı yetersiz", c: "Ön seçici yalıtımı yetersiz", short: "Kısa devre dayanımı yetersiz", taps: "Konum sayısı yetersiz", other: "Tip uygun değil" },
  id: { A: "Arus melebihi batas", V: "Tegangan step melebihi batas", kVA: "Kapasitas step melebihi batas", um: "Kelas tegangan kurang", earth: "Isolasi tanah kurang", a: "Isolasi ujung belitan kurang", a1: "Isolasi kontak kurang", b: "Isolasi fase kurang", c: "Isolasi pra-selektor kurang", short: "Ketahanan hubung singkat kurang", taps: "Posisi kurang", other: "Tipe tidak sesuai" },
} as const satisfies Record<Lang, Record<string, string>>;

/** The check of `reviewDuty` a word stands for. */
const KIND: Record<string, keyof typeof SHORT.zh> = {
  A: "A", V: "V", kVA: "kVA", Um: "um", systemUm: "um", shortKa: "short", shortPeakKa: "short", LI: "earth", AC: "earth", taps: "taps",
};

export function insulationText(lang: Lang) {
  return labels[lang];
}

/** One word for each rating that is too low, in the order of the review. */
export function shortfalls(lang: Lang, checks: readonly { key: string; pass: boolean }[]): string[] {
  const kinds = checks.filter((c) => !c.pass).map((c) => KIND[c.key] ?? (c.key.startsWith("c") ? "c" : c.key.split("_")[0] as "a" | "a1" | "b"));
  return [...new Set<keyof typeof SHORT.zh>(kinds.length ? kinds : ["other"])].map((k) => SHORT[lang][k]);
}

/** A distance by its name, without the letter it has on the sketch. */
export const distanceName = (lang: Lang, id: string) =>
  t(lang, distances.find((d) => d.id === id)!.label).replace(/^[abc][12]?[ ·]+/, "").replace(/^./, (c) => c.toLocaleUpperCase(lang));

export function earthPrompt(lang: Lang, input: SelectInput) {
  const gap = missingEarth(input.bilKv, input.pfKv);
  if (!gap) return t(lang, "confirmEarthUm");
  const tx = insulationText(lang);
  return lang === "zh" ? tx.confirm + tx.earth + (gap === "LI" ? tx.li : tx.ac) : t(lang, "earthInsul") + " · " + gap;
}

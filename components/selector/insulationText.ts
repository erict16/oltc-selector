import { t, type Lang } from "@/lib/i18n";
import { missingEarth } from "@/lib/insulationReview";
import type { SelectInput } from "@/lib/types";

const labels = {
  zh: {
    confirm: "待确认", earth: "对地", li: "雷电冲击", ac: "工频耐压",
    title: "开关耐压校验", item: "项目", required: "要求", rating: "开关耐压",
    result: "结果", pass: "满足", fail: "超限", missing: "未提供",
    unverified: "待核", inapplicable: "不适用", excluded: "该开关不适用，未参与校验", auto: "自动",
    manual: "手动",
  },
  en: {
    confirm: "Confirm", earth: "Earth", li: "LI", ac: "AC",
    title: "Withstand checks", item: "Test", required: "Required", rating: "Rating",
    result: "Result", pass: "Pass", fail: "Exceeds", missing: "Not given",
    unverified: "Verify", inapplicable: "N/A", excluded: "Not applicable to this unit, excluded from checks", auto: "Auto",
    manual: "Manual",
  },
  es: {
    confirm: "Confirmar", earth: "Tierra", li: "LI", ac: "AC",
    title: "Verificación del aislamiento", item: "Prueba", required: "Requisito", rating: "Soporta",
    result: "Resultado", pass: "Cumple", fail: "Excede", missing: "Sin dato",
    unverified: "Verificar", inapplicable: "No aplica", excluded: "No aplicable a esta unidad, sin verificar", auto: "Auto",
    manual: "Manual",
  },
  vi: {
    confirm: "Xác nhận", earth: "Đất", li: "LI", ac: "AC",
    title: "Kiểm tra cách điện", item: "Thử", required: "Yêu cầu", rating: "Định mức",
    result: "Kết quả", pass: "Đạt", fail: "Vượt", missing: "Chưa nhập",
    unverified: "Cần kiểm tra", inapplicable: "Không áp dụng", excluded: "Không áp dụng cho thiết bị này, không kiểm tra", auto: "Tự động",
    manual: "Thủ công",
  },
  tr: {
    confirm: "Doğrula", earth: "Toprak", li: "LI", ac: "AC",
    title: "Yalıtım kontrolü", item: "Test", required: "Gereken", rating: "Dayanım",
    result: "Sonuç", pass: "Uygun", fail: "Aşıyor", missing: "Girilmedi",
    unverified: "Doğrula", inapplicable: "Geçersiz", excluded: "Bu ünitede geçerli değil, kontrol edilmedi", auto: "Otomatik",
    manual: "Manuel",
  },
  id: {
    confirm: "Konfirmasi", earth: "Tanah", li: "LI", ac: "AC",
    title: "Pemeriksaan isolasi", item: "Uji", required: "Syarat", rating: "Batas",
    result: "Hasil", pass: "Lulus", fail: "Melebihi", missing: "Kosong",
    unverified: "Periksa", inapplicable: "Tak berlaku", excluded: "Tidak berlaku untuk unit ini, tidak diperiksa", auto: "Otomatis",
    manual: "Manual",
  },
} as const;

export function insulationText(lang: Lang) {
  return labels[lang];
}

export function earthPrompt(lang: Lang, input: SelectInput) {
  const gap = missingEarth(input.bilKv, input.pfKv);
  if (!gap) return t(lang, "confirmEarthUm");
  const tx = insulationText(lang);
  return lang === "zh" ? tx.confirm + tx.earth + (gap === "LI" ? tx.li : tx.ac) : t(lang, "earthInsul") + " · " + gap;
}

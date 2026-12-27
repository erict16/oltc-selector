import { compareInsulation, type Limits } from "./insulationReview";
import {
  SERIES,
  wsgInternalWithstand,
  wslAcrossTapWithstand,
  wslOperatingPositions,
  wslPhaseBWithstand,
  a1Withstand,
  earthInsulationFor,
  fixedInternalInsulation,
  internalInsulation,
  coversInternalTable,
  stepCapacityKva,
  ratingCoversDuty,
} from "./catalog";
import { requiredCage, normOctcContact, octcContactPositions, octcPositionsAsked } from "./octcRules";
import { maxStepVoltageForSeries } from "./engine";
import { statedDistances } from "./insulationRules";
import { normalizeType, parseTypeString } from "./parseType";
import { commercialTypeExists } from "./typeExists";
import { toExport } from "./domesticModel";
import { transformerTapsFromCode } from "./tapCode";
import type { SelectInput, SelectorSize, Lang } from "./types";

// Keep the original spelling and catalogue verdict. A similar catalogue key
// is a lookup aid only, never authority to substitute a customer's type.
export function lookupType(raw: string) {
  const original = normalizeType(toExport(raw.trim()));
  const exists = commercialTypeExists(original);
  const stripped = original.replace(
    /^((?:3x)?(?:CM2|CM|SHZV|SDZV)I-\d+)Y\//,
    "$1/",
  );
  const reference =
    !exists && stripped !== original && commercialTypeExists(stripped)
      ? stripped
      : null;
  return { original, exists, reference };
}

const phrases = {
  zh: [
    "变压器绕组接线图",
    "分接表（各档电流及级电压）",
    "对地工频和雷电冲击耐压",
    "调压绕组内部耐压",
    "过载电流和持续时间",
    "特殊接线及工作位置表",
    "短路电流和持续时间",
    "恢复电压和绕组电容",
    "原订货表上的完整型号",
    "按变磁通计算，级电压按每级平均匝数和最大磁通估算。",
  ],
  en: [
    "Winding diagram and flux regulation",
    "Current and step voltage at each tap",
    "Insulation to earth (Um, AC, LI)",
    "Internal winding withstand levels",
    "Overload current and duration",
    "Special wiring and operating positions",
    "Short-circuit current and duration",
    "Recovery voltage and winding capacitance",
    "Verify the original type designation",
    "Step voltage assumes average turns per step at extreme flux. Verify each tap.",
  ],
  vi: [
    "Sơ đồ dây và điều chỉnh từ thông",
    "Dòng và điện áp bước từng nấc",
    "Cách điện đất Um, AC, LI",
    "Cách điện trong cuộn dây",
    "Dòng quá tải và thời gian",
    "Sơ đồ đặc biệt và các vị trí",
    "Dòng ngắn mạch và thời gian",
    "Điện áp phục hồi, điện dung và điện trở nối",
    "Kiểm tra mã gốc",
    "Điện áp bước ước tính theo số vòng trung bình và từ thông cực trị. Kiểm tra từng nấc.",
  ],
  es: [
    "Esquema y regulación de flujo",
    "Corriente y tensión por toma",
    "Aislamiento a tierra Um, AC, LI",
    "Aislamiento interno",
    "Sobrecarga y duración",
    "Conexión especial y posiciones",
    "Cortocircuito y duración",
    "Tensión de recuperación, capacidad y resistencia de polarización",
    "Verificar la referencia original",
    "Estimación con espiras medias y flujo extremo. Verifique cada toma.",
  ],
  tr: [
    "Sargı şeması ve akı ayarı",
    "Her kademede akım ve gerilim",
    "Toprak yalıtımı Um, AC, LI",
    "İç yalıtım",
    "Aşırı yük akımı ve süresi",
    "Özel bağlantı ve konumlar",
    "Kısa devre akımı ve süresi",
    "Toparlanma gerilimi, kapasitans ve direnç",
    "Özgün kodu doğrulayın",
    "Ortalama sarım ve uç akı ile hesaplandı. Her kademeyi doğrulayın.",
  ],
  id: [
    "Diagram belitan dan pengaturan fluks",
    "Arus dan tegangan setiap posisi",
    "Isolasi tanah Um, AC, LI",
    "Isolasi internal",
    "Arus beban lebih dan durasi",
    "Sambungan khusus dan posisi",
    "Arus hubung singkat dan durasi",
    "Tegangan pemulihan, kapasitansi dan resistor pengikat",
    "Periksa kode asli",
    "Estimasi memakai lilitan rata-rata dan fluks ekstrem. Periksa tiap posisi.",
  ],
};

const purposes: Record<Lang, string[]> = {
  zh: [
    "确定开关装在哪、流过多大电流",
    "核对每一档是否超限",
    "定开关对地 Um 等级",
    "定选择器等级 B/C/D",
    "核对过载能力",
    "确认档数能否接出",
    "核对短路耐受",
    "判断要不要电位电阻",
    "确认原订的型号和接线",
  ],
  en: [
    "Shows where the switch sits and its current",
    "Checks every tap against the limits",
    "Sets the Um class",
    "Sets the selector grade B/C/D",
    "Checks the overload rating",
    "Confirms the positions can be wired",
    "Checks short-circuit withstand",
    "Determines whether a tie-in resistor is needed",
    "Confirms the type ordered",
  ],
  vi: [
    "Xác định vị trí và dòng qua bộ chuyển",
    "Kiểm tra từng nấc với giới hạn",
    "Xác định cấp Um",
    "Xác định cấp bộ chọn B/C/D",
    "Kiểm tra khả năng quá tải",
    "Xác nhận số vị trí đấu được",
    "Kiểm tra khả năng chịu ngắn mạch",
    "Quyết định có cần điện trở nối",
    "Xác nhận mã đã đặt",
  ],
  es: [
    "Indica dónde va el cambiador y su corriente",
    "Compara cada toma con los límites",
    "Fija la clase Um",
    "Fija el grado del selector B/C/D",
    "Verifica la sobrecarga admisible",
    "Confirma que las posiciones se pueden conectar",
    "Verifica el cortocircuito",
    "Decide si hace falta resistencia de polarización",
    "Confirma el modelo pedido",
  ],
  tr: [
    "Anahtarın yerini ve akımını gösterir",
    "Her kademeyi sınırlarla karşılaştırır",
    "Um sınıfını belirler",
    "Seçici sınıfını belirler (B/C/D)",
    "Aşırı yük dayanımını kontrol eder",
    "Konumların bağlanabildiğini doğrular",
    "Kısa devre dayanımını kontrol eder",
    "Direnç gerekip gerekmediğine karar verir",
    "Sipariş edilen modeli doğrular",
  ],
  id: [
    "Menentukan letak sakelar dan arusnya",
    "Memeriksa tiap posisi terhadap batas",
    "Menentukan kelas Um",
    "Menentukan kelas selektor B/C/D",
    "Memeriksa kemampuan beban lebih",
    "Memastikan posisi bisa disambung",
    "Memeriksa ketahanan hubung singkat",
    "Menentukan perlu tidaknya resistor pengikat",
    "Memastikan tipe yang dipesan",
  ],
};

export function reviewDuty(
  i: SelectInput,
  raw: string,
  lang: Lang,
  assumedUm = false,
  variableFlux = false,
  opts: { statedTapTable?: boolean; systemFloorKv?: number } = {},
) {
  const { original, reference, exists } = lookupType(raw);
  const p = parseTypeString(reference ?? original);
  const family = p?.family === "WDL" ? "WSL" : p?.family;
  const s = SERIES.find((x) => x.code === family);
  if (!p || !s || (!exists && !reference)) return null;
  const octc = i.dutyKind === "octc";
  if (octc !== (s.dutyKind === "octc")) return null;
  const pitch = Number(p.tapCode.slice(0, 2));
  const v = octc ? null : maxStepVoltageForSeries(s, pitch, p.currentA);
  const kva = octc ? null : stepCapacityKva(s, p.currentA, pitch, i.throughCurrentA);
  const earth = earthInsulationFor(p.umKv, octc, s.id);
  const cage = s.structure === "cage";
  const taps = !octc ? transformerTapsFromCode(p.tapCode)
    : cage ? wslOperatingPositions(p.tapCode) : octcContactPositions(p.tapCode);
  const expected = octc ? octcPositionsAsked(i) :
    i.regulation === "linear"
      ? i.positions
      : i.plusMinusSteps
        ? 2 * i.plusMinusSteps + 1
        : i.positions && i.midPositions
          ? i.positions - i.midPositions + 1
          : undefined;
  // On a de-energized type the Roman numeral denotes wiring, not phases.
  const singleDrum = p.family === "WDG" || p.family === "WLG";
  const multi = octc ? !singleDrum && i.phases !== "I" : p.phases !== "I";
  const need = statedDistances(i, multi ? "III" : "I", octc ? "linear" : i.regulation);
  if (i.acrossTapBilKv || i.acrossTapPfKv)
    need.a = { li: i.acrossTapBilKv || 0, pf: i.acrossTapPfKv || 0 };
  const table = octc ? null : p.selectorSize
    ? internalInsulation(s.id, p.selectorSize as SelectorSize)
    : fixedInternalInsulation(
        s.id,
        p.umKv,
        p.connection === "D" ? "D" : "Y",
        pitch,
      );
  const checks: {
    key: string;
    required: number;
    limit: number;
    pass: boolean;
  }[] = [];
  function check(
    key: string,
    n?: number | null,
    limit?: number | null,
    equal = false,
  ) {
    if (n && limit)
      checks.push({
        key,
        required: n,
        limit,
        pass: equal ? n === limit : ratingCoversDuty(n, limit),
      });
  }
  check("A", i.throughCurrentA, p.currentA);
  check("V", i.stepVoltageV, v);
  check("kVA", (i.stepVoltageV * i.throughCurrentA) / 1000, kva);
  if (!assumedUm) check("Um", i.umKv, p.umKv);
  check("systemUm", opts.systemFloorKv, p.umKv);
  const limits: Limits = { earth: earth ? { li: earth.bil, pf: earth.pf } : null };
  check("AC", i.pfKv, earth?.pf);
  check("LI", i.bilKv, earth?.bil);
  const a1Lim = a1Withstand(s.id, p.currentA);
  limits.a1 = a1Lim;
  if (a1Lim) {
    check("a1_LI", i.insulA1BilKv, a1Lim.li);
    check("a1_AC", i.insulA1PfKv, a1Lim.pf);
  }
  // OCTC contacts cover a range of operating positions. A stated contact
  // code, unlike the number of taps, must match exactly.
  check("taps", expected, taps, !octc);
  let internal = table && Object.keys(need).length ? coversInternalTable(table, need) : null;
  if (table) {
    for (const key of ["a", "b", "c1", "c2"] as const) {
      limits[key] = { li: table[`${key}_li`], pf: table[`${key}_pf`] };
    }
  }
  if (octc) {
    const conn = p.connection === "D" ? "D" : "Y";
    const size = p.selectorSize as SelectorSize;
    const octcLimits = cage ? {
      a: size ? wslAcrossTapWithstand(size, wslOperatingPositions(p.tapCode), p.umKv, p.currentA, p.phases) : null,
      b: size ? wslPhaseBWithstand(p.umKv, conn, p.phases, size) : null,
    } : wsgInternalWithstand(p.umKv, conn);
    Object.assign(limits, octcLimits);
    const start = checks.length;
    let unknown = false;
    for (const key of ["a", "b"] as const) {
      if (!need[key]) continue;
      const pair = limits?.[key];
      if (!pair) unknown = true;
      check(key + "_LI", need[key].li, pair?.li);
      check(key + "_AC", need[key].pf, pair?.pf);
    }
    if (need.a || need.b) internal = checks.slice(start).some(c => !c.pass) ? false : unknown ? null : true;
  }
  const insulation = compareInsulation(i, multi, limits);
  const unverified = insulation.filter(r => r.state === "unverified");
  const special = !!expected && (octc ? !taps || taps < expected : taps !== expected);
  const nearLimit =
    i.throughCurrentA > p.currentA * 0.95 && i.throughCurrentA <= p.currentA;
  const missing = new Set<number>();
  if (i.transformerKind === "auto") missing.add(0);

  if (!octc && (!i.stepVoltageV || (i.transformerKind === "auto" && !opts.statedTapTable) || !kva)) missing.add(1);
  if (assumedUm || !i.pfKv || !i.bilKv || !earth || (opts.systemFloorKv ?? 0) > p.umKv) missing.add(2);
  if (
    internal === null ||
    unverified.length > 0 ||
    !i.acrossTapBilKv ||
    !i.acrossTapPfKv ||
    (i.regulation === "coarse_fine" && (!i.insulC1BilKv || !i.insulC1PfKv)) ||
    (multi &&
      (!i.insulBBilKv ||
        !i.insulBPfKv ||
        (i.regulation === "coarse_fine" && (!i.insulC2BilKv || !i.insulC2PfKv))))
  )
    missing.add(3);
  if (nearLimit) missing.add(4);
  if (special || !expected) missing.add(5);
  if (reference) missing.add(8);
  const noSuffixReg = s.id === "hwdk" || s.id === "cvt" || s.id === "cz";
  const reg = p.tapCode.endsWith("W")
    ? "reversing"
    : p.tapCode.endsWith("G")
      ? "coarse_fine"
      : "linear";
  const units = i.phases.length; // I / II / III
  const requestedCage = cage ? requiredCage(i.octcContact) : undefined;
  const cageMismatch = !!requestedCage && p.selectorSize !== requestedCage;
  const incompatible = octc
    ? cageMismatch || !s.mounting.includes(i.mounting) ||
      (!!i.preferStructure && i.preferStructure !== "auto" && s.structure !== i.preferStructure) ||
      (!!i.octcSeries && i.octcSeries !== "auto" && i.octcSeries !== p.phases) ||
      (!!i.octcContact && normOctcContact(i.octcContact) !== p.tapCode) ||
      (i.connection === "D" && p.connection === "Y") ||
      (singleDrum && (p.unitCount !== units || i.connection === "D"))
    : i.medium !== s.medium ||
    (!!i.preferStructure && i.preferStructure !== "auto" && s.structure !== i.preferStructure) ||
    (!noSuffixReg && reg !== i.regulation) ||
    !s.mounting.includes(i.mounting) ||
    (p.connection && i.connection !== "any" && p.connection !== i.connection) ||
    (i.combinedOnly && s.structure !== "combined") ||
    !(
      (p.phases === i.phases && p.unitCount === 1) ||
      (p.phases === "I" && p.unitCount === units)
    );
  const status: "outside" | "verify_wiring" | "conditional" | "screened" =
    incompatible ||
    internal === false ||
    checks.some((c) => !c.pass && (octc || c.key !== "taps"))
      ? "outside"
      : special || reference
        ? "verify_wiring"
        : missing.size
          ? "conditional"
          : "screened";
  const ids = octc ? [...missing, 6] : [...missing, 6, 7];
  return {
    status,
    checks,
    insulation,
    internal,
    nearLimit,
    reference,
    configurationFits: !incompatible,
    ...(cageMismatch ? { cageMismatch: { requested: requestedCage, actual: p.selectorSize } } : {}),
    estimate: !octc && variableFlux ? phrases[lang][9] : undefined,
    requirements: ids.map((n) => ({
      parameter: phrases[lang][n],
      item: n,
      purpose: n === 3 && !s.usesSelectorSize ? ({
        zh: "核对开关内部绝缘耐压",
        en: "Check internal insulation withstands",
        vi: "Kiểm tra độ bền cách điện bên trong",
        es: "Verificar el aislamiento interno",
        tr: "İç yalıtım dayanımını kontrol eder",
        id: "Periksa ketahanan isolasi internal",
      })[lang] : purposes[lang][n],
    })),
    pending: [...ids.map((n) => phrases[lang][n]),
      ...unverified.map(r => `${r.id} ${r.test} ${r.required} kV`),
    ],
    request:
      ({
        zh: "请提供以下资料，以便我们核对分接开关：\n",
        en: "Please provide the following details so we can verify the tap-changer selection:\n",
        vi: "Vui lòng cung cấp các thông tin sau để chúng tôi kiểm tra lựa chọn bộ chuyển nấc:\n",
        es: "Por favor, envíenos la siguiente información para verificar la selección del cambiador de tomas:\n",
        tr: "Kademe değiştirici seçimini doğrulayabilmemiz için lütfen aşağıdaki bilgileri iletin:\n",
        id: "Mohon kirimkan informasi berikut agar kami dapat memverifikasi pemilihan pengubah tap:\n",
      }[lang]) +
      ids
        .filter((n) => n !== 9)
        .map((n) => "- " + phrases[lang][n])
        .join("\n"),
  };
}

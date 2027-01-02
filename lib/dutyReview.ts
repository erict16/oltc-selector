import { compareInsulation, type Limits } from "./insulationReview";
import {
  SERIES,
  SIZE_ORDER,
  octcInternalWithstand,
  wslOperatingPositions,
  LINEAR_ONLY,
  a1Withstand,
  earthInsulationFor,
  fixedInternalInsulation,
  internalInsulation,
  maxStepVoltageForSeries,
  stepCapacityKva,
  stepShare,
  ratingCoversDuty,
} from "./catalog";
import { requiredCage, octcUnitPhases, fixedCageFor, normOctcContact, octcAcrossAc, octcContactPositions, octcPositionsAsked } from "./octcRules";
import { esterRulesOut } from "./engine";
import { normalizeType, parseTypeString } from "./parseType";
import { commercialTypeExists, openConnection } from "./typeExists";
import { toExport } from "./domesticModel";
import { recoveryLimitKv, shortRating, thermalLimitKa, withinKa } from "./shortCircuit";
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
    "短路持续时间",
    "短路电流峰值",
    "过载倍数",
    "电炉变工况（接线图和铭牌）",
    "整流变工况（电流波形和每年操作次数）",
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
    "Short-circuit duration",
    "Short-circuit peak current",
    "Overload factor",
    "Furnace duty (wiring diagram and nameplate)",
    "Rectifier duty (current waveform and operations a year)",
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
    "Thời gian ngắn mạch",
    "Dòng ngắn mạch đỉnh",
    "Hệ số quá tải",
    "Điều kiện máy biến áp lò (sơ đồ đấu dây và nhãn máy)",
    "Điều kiện máy biến áp chỉnh lưu (dạng sóng dòng điện và số lần chuyển nấc mỗi năm)",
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
    "Duración del cortocircuito",
    "Cresta de la corriente de cortocircuito",
    "Factor de sobrecarga",
    "Servicio de horno (esquema de conexión y placa)",
    "Servicio de rectificador (forma de onda de la corriente y maniobras al año)",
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
    "Kısa devre süresi",
    "Kısa devre tepe akımı",
    "Aşırı yük katsayısı",
    "Ocak trafosu koşulu (bağlantı şeması ve etiket)",
    "Redresör trafosu koşulu (akım dalga şekli ve yıllık işlem sayısı)",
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
    "Durasi hubung singkat",
    "Arus puncak hubung singkat",
    "Faktor beban lebih",
    "Kondisi trafo tungku (diagram belitan dan pelat nama)",
    "Kondisi trafo penyearah (bentuk gelombang arus dan jumlah operasi per tahun)",
  ],
};

const purposes: Record<Lang, string[]> = {
  zh: [
    "确定开关装在哪、流过多大电流",
    "核对每一档是否超限",
    "定开关对地 Um 等级",
    "定分接选择器等级",
    "核对过载能力",
    "确认档数能否接出",
    "核对短路耐受",
    "判断要不要电位电阻",
    "确认原订的型号和接线",
    "定开关的电流",
    "由厂家确认型号",
  ],
  en: [
    "Shows where the switch sits and its current",
    "Checks every tap against the limits",
    "Sets the Um class",
    "Sets the selector grade",
    "Checks the overload rating",
    "Confirms the positions can be wired",
    "Checks short-circuit withstand",
    "Determines whether a tie-in resistor is needed",
    "Confirms the type ordered",
    "Sets the current of the switch",
    "Lets the factory confirm the type",
  ],
  vi: [
    "Xác định vị trí và dòng qua bộ chuyển",
    "Kiểm tra từng nấc với giới hạn",
    "Xác định cấp Um",
    "Xác định cấp bộ chọn",
    "Kiểm tra khả năng quá tải",
    "Xác nhận số vị trí đấu được",
    "Kiểm tra khả năng chịu ngắn mạch",
    "Quyết định có cần điện trở nối",
    "Xác nhận mã đã đặt",
    "Xác định dòng của bộ chuyển nấc",
    "Để nhà máy xác nhận loại",
  ],
  es: [
    "Indica dónde va el cambiador y su corriente",
    "Compara cada toma con los límites",
    "Fija la clase Um",
    "Fija el grado del selector",
    "Verifica la sobrecarga admisible",
    "Confirma que las posiciones se pueden conectar",
    "Verifica el cortocircuito",
    "Decide si hace falta resistencia de polarización",
    "Confirma el modelo pedido",
    "Fija la corriente del cambiador",
    "Permite a la fábrica confirmar el tipo",
  ],
  tr: [
    "Anahtarın yerini ve akımını gösterir",
    "Her kademeyi sınırlarla karşılaştırır",
    "Um sınıfını belirler",
    "Seçici sınıfını belirler",
    "Aşırı yük dayanımını kontrol eder",
    "Konumların bağlanabildiğini doğrular",
    "Kısa devre dayanımını kontrol eder",
    "Direnç gerekip gerekmediğine karar verir",
    "Sipariş edilen modeli doğrular",
    "Anahtarın akımını belirler",
    "Fabrikanın tipi doğrulamasını sağlar",
  ],
  id: [
    "Menentukan letak sakelar dan arusnya",
    "Memeriksa tiap posisi terhadap batas",
    "Menentukan kelas Um",
    "Menentukan kelas selektor",
    "Memeriksa kemampuan beban lebih",
    "Memastikan posisi bisa disambung",
    "Memeriksa ketahanan hubung singkat",
    "Menentukan perlu tidaknya resistor pengikat",
    "Memastikan tipe yang dipesan",
    "Menentukan arus sakelar",
    "Agar pabrik mengonfirmasi tipe",
  ],
};

/** For reading; the pass beside it is taken on the exact figures. */
const ka4 = (n: number) => Math.round(n * 1e4) / 1e4;
/** 86.6 kV; more digits only where 65.008 above 65 would read 65. */
const rangeKvShown = (n: number, limit: number) => (Math.round(n * 10) / 10 > limit ? Math.round(n * 10) / 10 : ka4(n));

export function reviewDuty(
  i: SelectInput,
  raw: string,
  lang: Lang,
  assumedUm = false,
  variableFlux = false,
  opts: { statedTapTable?: boolean; systemFloorKv?: number; statedInput?: SelectInput } = {},
) {
  const { original, reference, exists } = lookupType(raw);
  const p = parseTypeString(reference ?? original);
  const family = p?.family === "WDL" ? "WSL" : p?.family;
  const s = SERIES.find((x) => x.code === family);
  if (!p || !s || (!exists && !reference)) return null;
  const octc = i.dutyKind === "octc";
  if (octc !== (s.dutyKind === "octc")) return null;
  const pitch = Number(p.tapCode.slice(0, 2));
  const voltages = octc ? null : transformerTapsFromCode(p.tapCode);
  const steps = voltages ? (voltages - 1) / (/[WG]$/.test(p.tapCode) ? 2 : 1) : undefined;
  // A furnace may use 80 % of either, as when a type is picked.
  const v = octc ? null : stepShare(i) * maxStepVoltageForSeries(s, pitch, p.currentA, steps);
  const ratedKva = octc ? null : stepCapacityKva(s, p.currentA, pitch, i.throughCurrentA);
  const kva = ratedKva && ratedKva * stepShare(i);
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
  const unitPhases = octcUnitPhases(p.family);
  const multi = octc ? unitPhases !== "I" : p.phases !== "I";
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
  // A current without its own rating is held to the one below it: over that it
  // fails, under it nothing is proven, so no pass and no margin (#189, #192).
  const unrated = !!s.unratedCurrents?.includes(p.currentA);
  const kvaNeed = (i.stepVoltageV * i.throughCurrentA) / 1000;
  if (!unrated || (v && !ratingCoversDuty(i.stepVoltageV, v))) check("V", i.stepVoltageV, v);
  if (!unrated || (kva && !ratingCoversDuty(kvaNeed, kva))) check("kVA", kvaNeed, kva);
  if (!assumedUm) check("Um", i.umKv, p.umKv);
  check("systemUm", opts.systemFloorKv, p.umKv);
  const short = shortRating(s.id, p.currentA);
  if (short) {
    // Exact limits: a withstand has no rounding allowance.
    for (const [key, required, limit] of [
      ["shortKa", i.shortKa, thermalLimitKa(short, i.shortS)],
      ["shortPeakKa", i.shortPeakKa, short.peakKa],
    ] as const) if (required) checks.push({ key, required: ka4(required), limit: ka4(limit), pass: withinKa(required, limit) });
  }
  const limits: Limits = { earth: earth ? { li: earth.bil, pf: earth.pf } : null };
  limits.a1 = octc ? null : a1Withstand(s.id, p.currentA);
  if (table) {
    for (const key of ["a", "b", "c1", "c2"] as const) {
      limits[key] = { li: table[`${key}_li`], pf: table[`${key}_pf`] };
    }
  }
  if (octc) {
    Object.assign(limits, octcInternalWithstand({
      cage, size: p.selectorSize as SelectorSize | undefined, contact: p.tapCode, um: p.umKv,
      conn: p.connection === "D" ? "D" : "Y", currentA: p.currentA, roman: p.phases,
    }));
  }

  // a not stated off circuit: the same twice-the-range rule as picking a type. Where the type
  // does not hold it the row says so; where it does, nothing was asked for and the row stays open.
  const rangeAc = octc && !i.acrossTapPfKv && limits.a ? octcAcrossAc(i, p.phases) : 0;
  const rangeShort = rangeAc > (limits.a?.pf ?? 0);
  const insulation = compareInsulation(i, multi, limits, opts.statedInput).map((r) =>
    rangeShort && r.id === "a" && r.test === "AC" ? { ...r, required: rangeKvShown(rangeAc, limits.a!.pf), state: "fail" as const } : r);
  const unchecked = insulation.filter(r => r.required && (r.state === "unverified" || r.state === "inapplicable"));
  for (const row of insulation) {
    if (row.state !== "pass" && row.state !== "fail") continue;
    const key = row.id === "earth" ? row.test : row.id + "_" + row.test;
    checks.push({ key, required: row.required!, limit: row.limit!, pass: row.state === "pass" });
  }
  // Keep the legacy aggregate scoped to the stated internal distances. a1
  // screens the family independently and does not determine the grade.
  const inner = insulation.filter(r => r.id !== "earth" && r.id !== "a1" && r.state !== "inapplicable");
  const stated = inner.filter(r => r.required);
  const internal = stated.some(r => r.state === "fail") ? false
    : stated.length && stated.every(r => r.state === "pass") ? true : null;
  check("taps", expected, taps, !octc);
  // Too few positions is a limit missed; another count or diagram is wiring to confirm (#197).
  const tapsShort = !octc && !!expected && !!taps && taps < expected;
  // A dry type's string carries no W / G, which proves nothing about them (#175).
  const regulationUnverified = LINEAR_ONLY.has(s.id) && i.regulation !== "linear";
  const special = (octc && (!p.selectorSize || p.family === "WLG" || (p.family === "WDG" && ["VI", "VII", "VIII"].includes(p.phases)) || (cage && (!limits.a || (multi && !limits.b))))) || regulationUnverified || !!openConnection(raw) || !!expected && (octc ? !taps || taps < expected : taps !== expected);
  const nearLimit =
    i.throughCurrentA > p.currentA * 0.95 && i.throughCurrentA <= p.currentA;
  const missing = new Set<number>();
  // A furnace stays open until the factory has settled its rules: first the overload, then the duty itself.
  if (i.furnace) missing.add((i.overload ?? "missing") === "missing" ? 12 : 13);
  // So does a rectifier: its waveform is for the factory to judge.
  if (i.rectifier) {
    missing.add(14);
    if ((i.overload ?? "missing") === "missing") missing.add(12);
  }
  if (i.transformerKind === "auto") missing.add(0);

  if (unrated) missing.add(1);
  if (!octc && (!i.stepVoltageV || (i.transformerKind === "auto" && !opts.statedTapTable) || !kva)) missing.add(1);
  if (assumedUm || !i.pfKv || !i.bilKv || !earth || (opts.systemFloorKv ?? 0) > p.umKv) missing.add(2);
  if (inner.some(r => r.state === "missing" || r.state === "unverified") ||
      unchecked.some(r => r.id === "a1" && r.state === "unverified")) missing.add(3);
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
  const requestedCage = fixedCageFor(i);
  // A stated grade is the least one wanted: a lower letter, or a type without grades, is not it.
  const requestedGrade = !octc && (i.selectorSize ?? "auto") !== "auto" ? (i.selectorSize as SelectorSize) : null;
  const gradeMismatch = !!requestedGrade &&
    SIZE_ORDER.indexOf(p.selectorSize as SelectorSize) < SIZE_ORDER.indexOf(requestedGrade);
  const cageMismatch = cage && !!requestedCage && p.selectorSize !== requestedCage;
  const incompatible = octc
    ? cageMismatch || (!!requestedCage && !cage) || !s.mounting.includes(i.mounting) ||
      (!!i.preferStructure && i.preferStructure !== "auto" && s.structure !== i.preferStructure) ||
      (!!i.octcSeries && i.octcSeries !== "auto" && i.octcSeries !== p.phases) ||
      (!!i.octcContact && normOctcContact(i.octcContact) !== p.tapCode) ||
      (i.connection === "D" && p.connection === "Y") ||
      (unitPhases === "I" ? p.unitCount !== units : unitPhases !== i.phases || p.unitCount !== 1) ||
      // Three single-phase drums are listed for a star point; one unit has no connection of its own.
      (p.family === "WDG" && i.phases === "III" && i.connection === "D") ||
      // Without a letter a reversing drum is the delta one, and only that has 5×7 (#171).
      (["WDG", "WLG"].includes(p.family) && p.tapCode === "5x7" && i.connection === "Y") ||
      (!cage && !!requiredCage(i.octcContact) && requiredCage(i.octcContact) !== p.selectorSize)
    : (i.mounting === "reactor" ? "oil_vacuum" : i.medium) !== s.medium ||
    esterRulesOut(i, s) || gradeMismatch ||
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
    checks.some((c) => !c.pass && (octc || tapsShort || c.key !== "taps"))
      ? "outside"
      : special || reference
        ? "verify_wiring"
        : missing.size || unchecked.length
          ? "conditional"
          : "screened";
  // Each part of the short circuit on its own: a stated rms leaves its time and its peak open.
  const from = i.shortFrom;
  const shortCircuit = !short || (!i.shortKa && !i.shortPeakKa) ? null : {
    current: !i.shortKa ? "not_checked" : from ? "from_impedance" : "stated",
    duration: !i.shortKa ? "not_checked" : (from ? from.timeStated : i.shortS) ? "stated" : "assumed",
    peak: !i.shortPeakKa ? "not_checked" : from && !from.peakStated ? "estimated" : "stated",
  };
  const openShort = shortCircuit?.current === "stated"
    ? [...(shortCircuit.duration === "assumed" ? [10] : []), ...(shortCircuit.peak === "not_checked" ? [11] : [])]
    : shortCircuit?.current === "from_impedance" ? [] : [6];
  const ids = [...missing, ...openShort, ...(octc ? [] : [7])];
  return {
    status,
    checks,
    insulation,
    internal,
    nearLimit,
    /** The type's own figures: 3 s and peak withstand, and the recovery voltage above which a tie-in resistor is needed. */
    ...(shortCircuit ? { shortCircuit } : {}),
    withstand: { shortCircuit: short, recoveryLimitKv: octc ? null : recoveryLimitKv(s.id) },
    reference,
    /** No brochure gives this current's step voltage and kVA. */
    ratingUnverified: unrated,
    /** The brochure gives this family linear regulation only. */
    regulationUnverified,
    configurationFits: !incompatible,
    ...(cageMismatch ? { cageMismatch: { requested: requestedCage, actual: p.selectorSize } } : {}),
    ...(gradeMismatch ? { gradeMismatch: { requested: requestedGrade, actual: p.selectorSize || null } } : {}),
    ...(!octc && variableFlux ? { estimate: phrases[lang][9] } : {}),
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
      })[lang] : purposes[lang][n === 12 ? 9 : n === 13 ? 10 : n > 9 ? 6 : n],
    })),
    pending: [...ids.map((n) => phrases[lang][n]),
      ...unchecked.map(r => `${r.id} ${r.test} ${r.required} kV`),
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

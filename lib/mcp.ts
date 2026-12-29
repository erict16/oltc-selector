/**
 * MCP server for agent platforms that cannot run a shell (2026-12-10:
 * a transformer maker's intranet agent on a self-hosted model).
 *
 * Two tools, both on the CLI's own code, so the type is the one the web page
 * and `oltc` give:
 *   select_tap_changer  the CLI's --json run, its parameters named after the flags
 *   explain_type        a type string read part by part, with its existence check
 *
 * No prices. The one outside call is the update check (#114, lib/mcpUpdate.ts):
 * it asks GitHub for the latest release once a day, sends nothing about the
 * selection, and only says so. OLTC_NO_UPDATE_CHECK=1 turns it off.
 */
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { readFileSync } from "node:fs";
import { z } from "zod";
import { bothNames, displayModel, isNaming, toExport, type Naming } from "./domesticModel";
import { webHashFromArgv } from "./cliToForm";
import { selectOltc } from "./engine";
import { formSelectInput } from "./formState";
import { decodePanelForm } from "./formUrl";
import { updateField } from "./mcpUpdate";
import { APP_VERSION } from "./appVersion";
import { octcContactPositions } from "./octcRules";
import { SERIES, wslOperatingPositions } from "./catalog";
import { lookupType, type reviewDuty } from "./dutyReview";
import { checkFormSanity, reviewFormModel } from "./formReview";
import { insulationWarnings, withstandFields, type WithstandArgs } from "./insulationReview";
import { checkInputSanity, formatDataWarnings } from "./inputSanity";
import { reviewSelection } from "./reviewSelection";
import { classChangeNote, runCli } from "./cli";
import { normalizeType, parseTypeString } from "./parseType";
import { transformerTapsFromCode } from "./tapCode";
import { commercialTypeExists, openConnection } from "./typeExists";

type Lang = "zh" | "en";

const DISCLAIMER: Record<Lang, string> = {
  zh: "型号仅供参考，下单前须经工程确认。",
  en: "For reference only. Confirm with engineering before finalizing the order specification.",
};

const num = (d: string) => z.number().describe(d);

/** Tool parameters. Each one is a CLI flag (snake_case of the flag name). */
export const SELECT_SHAPE = {
  line: z
    .string()
    .describe(
      'Tender or nameplate line with MVA and kV, e.g. "125MVA 225±8x1,25%/115/35kV YNa0d11". Do NOT pass prose without MVA (use iu + um instead). Other parameters given beside it win.',
    )
    .optional(),
  mva: num("Transformer capacity (MVA). With kv: Imax from the rated current at the lowest tap.").optional(),
  kv: num("Rated voltage of the tapped winding (kV). Also pass it beside iu when the OS gives it: 330 kV and up raises the selector grade.").optional(),
  iu: num("Typed current (A): the lowest-tap current, or the rated current with basis rated; k multiplies it. Use instead of mva.").optional(),
  os_imax: num("Capacity path: the Imax the OS or maker states at the lowest tap (A).").optional(),
  basis: z.enum(["lowest", "rated"]).describe("Current the safety factor multiplies: lowest (lowest-tap current, default) or rated (rated current; k then defaults to 1.2). With iu: what iu is. Use rated when the user says 按额定 / on rated current.").optional(),
  k: num("Safety factor >= 1, on mva or iu. Default 1.0; 1.2 with basis rated.").optional(),
  kind: z.enum(["two", "auto"]).describe("Transformer kind: two-winding or autotransformer.").optional(),
  tap: z
    .enum(["neutral", "line", "mid", "junction", "mv-line"])
    .describe(
      "Where the tap changer sits. Two-winding: neutral / line / mid (mid = middle of the tapped winding, 绕组中部). Autotransformer: junction = series winding MV end (串联绕组中压端, \"tapped at the series winding\", the default); mv-line = a regulating winding in the MV line terminal (中压出线 / 中压线端, \"LTC in the 115 kV line\"); neutral = at the neutral end (中性点). Sets current, step voltage and Um.",
    )
    .optional(),
  regulates: z
    .enum(["hv", "mv"])
    .describe("Autotransformer (kind='auto'): which voltage the ± range regulates, the other held. Neutral and junction default hv; junction mv = HV held, MV regulated (variable flux). tap='mv-line' default mv; hv = tap winding in the MV lead regulating HV with MV held (variable flux).")
    .optional(),
  winding: z.enum(["star", "delta"]).describe("Tapped winding connection (two-winding).").optional(),
  hv: num("Autotransformer HV rated voltage (kV).").optional(),
  mv: num("Autotransformer MV rated voltage (kV).").optional(),
  earth_um: num("Insulation to earth from the OS or maker, as a Um class (kV). Overrides the rule.").optional(),
  earth_li: num("Stated insulation-to-earth lightning impulse withstand LI / BIL (kV, 对地雷电冲击), checked against each family's own brochure table (e.g. OCTC 72.5 kV is 325 kV, HWDK 72.5 kV is 400 kV).").optional(),
  earth_ac: num("Stated insulation-to-earth power-frequency AC withstand (kV, 对地工频耐受), checked against each family's brochure table.").optional(),
  um: num("Equipment Um (kV), on the iu path.").optional(),
  ust: num("Step voltage (V), as the OS states it.").optional(),
  step_pct: num("Step as a percent (1.25 means 1.25 %). Capacity path only.").optional(),
  reg: z.enum(["W", "G", "0"]).describe("Regulation: W reversing, G coarse-fine, 0 linear. Leave it out for a dry type unless stated: those are linear.").optional(),
  pm: z.number().int().describe("± steps, a whole number (8 for ±8).").optional(),
  pos: z.number().int().describe("Operating positions (linear and off-circuit).").optional(),
  range: z.string().describe('Tap range, e.g. "+4/-12x1.25%" or "±8x1.25%". For an even ±N, pm and step_pct do the same.').optional(),
  minus: z.number().int().describe("Minus steps for the lowest-tap current. Capacity (mva) path ONLY — never pass with iu.").optional(),
  mid: z.union([z.literal(1), z.literal(3)]).describe("Mid positions of the W/G diagram (3 as in 10193W, 1 as in 10191W). Leave it out unless the spec names the diagram or the positions.").optional(),
  conn: z.enum(["Y", "D"]).describe("Switch at the star point (Y) or line end / delta (D). iu path ONLY — never combine with tap or mva (use tap instead).").optional(),
  phases: z.enum(["I", "II", "III"]).describe(
      "Phases to cover (II: two-phase, e.g. V/v traction). For a bank of three single-phase switches use III and keep 3x in the proposed type. It does not make the transformer single-phase: for a single-phase transformer write \"single-phase\" in line with the line-to-line kV, e.g. \"75MVA 230/√3±8x1.25%/13.8kV single-phase\".",
    ).optional(),
  tertiary_loaded: z.boolean().describe("Set true for a loaded tertiary on a neutral-end autotransformer. Supply maker worst-tap current as os_imax.").optional(),
  octc: z.boolean().describe("Off-circuit (de-energized) tap changer instead of on-load.").optional(),
  structure: z
    .enum(["auto", "combined", "compound", "cage", "drum"])
    .describe("Construction filter. combined = 组合式 (separate diverter and selector), compound = 复合式 (selector switch), cage = 笼式, drum = 鼓式.")
    .optional(),
  series: z
    .enum(["II", "IV", "V", "VI", "VII", "VIII"])
    .describe(
      "Off-circuit wiring scheme. Off-circuit only. II reversing (正反调), IV linear (线性调), V single bridging (单桥跨接), VI Y-D change-over (Y-D转换), VII double bridging (双桥跨接), VIII series-parallel (串并联).",
    )
    .optional(),
  mount: z
    .enum(["in-tank", "on-tank", "dry", "reactor"])
    .describe(
      "Mounting. dry: a dry-type transformer (干变). reactor: the HWDK reactor-type switch (电抗式), for a regulating shunt reactor (电抗器, Mvar) or furnace up to Um 72.5 kV. A shunt reactor above 72.5 kV (e.g. 420 kV, 250 Mvar): leave mount out and size it as a transformer, Mvar as mva, tap at the neutral (sold with SHZV / CM).",
    )
    .optional(),
  medium: z.enum(["vacuum", "oil"]).describe("Switching medium (on-load).").optional(),
  contact: z.string().describe('Off-circuit contact. Use 6x5A to require cage A, 6x5 to allow resizing.').optional(),
  across_li: num("Stated LI withstand across the tap winding, distance a (kV, 调压绕组首末端间雷电). Applies to all OLTC and OCTC families.").optional(),
  across_ac: num("Stated AC withstand across the tap winding, distance a (kV, 调压绕组首末端间工频).").optional(),
  b_li: num("Stated phase-to-phase LI withstand between tap windings of different phases, distance b (kV, 相间雷电). Applies to multi-phase (II/III) OLTC and OCTC (use b_li, NOT c1_li, for 相间耐压).").optional(),
  b_ac: num("Stated phase-to-phase AC withstand, distance b (kV, 相间工频). Applies to multi-phase (II/III) OLTC and OCTC.").optional(),
  a1_li: num("Stated LI withstand between the selected and preselected taps of the tap selector, distance a1 (kV, 调压级间雷电). On-load only.").optional(),
  a1_ac: num("Stated AC withstand, distance a1 (kV, 调压级间工频). On-load only.").optional(),
  c1_li: num("Stated LI withstand, change-over selector to take-off terminal, distance c1 (kV). On-load coarse/fine (G) only (never OCTC).").optional(),
  c1_ac: num("Stated AC withstand, distance c1 (kV). On-load coarse/fine (G) only (never OCTC).").optional(),
  c2_li: num("Stated LI withstand between change-over selectors of different phases, distance c2 (kV). On-load multi-phase (II/III) coarse/fine (G) only (never OCTC).").optional(),
  c2_ac: num("Stated AC withstand, distance c2 (kV). On-load multi-phase (II/III) coarse/fine (G) only (never OCTC).").optional(),
  grade: z.enum(["B", "C", "D", "DE"]).describe("Manually selected selector grade. On-load only.").optional(),
  lang: z.enum(["zh", "en"]).describe("Language of the reasons and notes: the language the user writes in. Default zh.").optional(),
  naming: z
    .enum(["export", "domestic"])
    .describe(
      "Which name model / alts use. Default follows lang, as on the web page: zh domestic (VCM, VCV-G, CHVT), en export (CM2, CV2, SHZVG). modelDomestic and modelExport give both; modelDomestic is null when the type has one name (SHZV, WSL, HWV…), which is normal. Set it only when the user asks for the other name first.",
    )
    .optional(),
};

export type SelectArgs = { [K in keyof typeof SELECT_SHAPE]?: z.infer<(typeof SELECT_SHAPE)[K]> };

/** Parameters that are a plain `--flag value`. Order is the order on the command line. */
const VALUE_FLAGS: [keyof SelectArgs, string][] = [
  ["line", "--line"],
  ["naming", "--naming"],
  ["mva", "--mva"],
  ["kv", "--kv"],
  ["iu", "--iu"],
  ["os_imax", "--os-imax"],
  ["basis", "--basis"],
  ["k", "--k"],
  ["kind", "--kind"],
  ["tap", "--tap"],
  ["regulates", "--regulates"],
  ["winding", "--winding"],
  ["hv", "--hv"],
  ["mv", "--mv"],
  ["earth_um", "--earth-um"],
  ["um", "--um"],
  ["ust", "--ust"],
  ["step_pct", "--step-pct"],
  ["reg", "--reg"],
  ["pm", "--pm"],
  ["pos", "--pos"],
  ["range", "--range"],
  ["minus", "--minus"],
  ["mid", "--mid"],
  ["conn", "--conn"],
  ["phases", "--phases"],
  ["structure", "--structure"],
  ["series", "--series"],
  ["mount", "--mount"],
  ["contact", "--contact"],
  ...withstandFields.map(({ param }): [keyof SelectArgs, string] => [param, "--" + param.replace("_", "-")]),
  ["grade", "--grade"],
];

/** The command line the tool runs. Shown in the result, so a run can be repeated with `oltc`. */
export function selectArgv(a: SelectArgs): string[] {
  const argv: string[] = [];
  for (const [key, flag] of VALUE_FLAGS) {
    const v = a[key];
    if (v === undefined || v === null || v === "") continue;
    argv.push(flag, String(v));
  }
  if (a.tertiary_loaded) argv.push("--tertiary-loaded");
  if (a.octc) argv.push("--octc");
  if (a.medium === "vacuum") argv.push("--vacuum");
  if (a.medium === "oil") argv.push("--oil");
  return argv;
}

function selectionContext(a: SelectArgs) {
  const lang: Lang = a.lang === "en" ? "en" : "zh";
  // Names follow the language, as on the web page (2026-12-12 Eric):
  // Chinese gives the domestic name first, English the export name.
  const argv = selectArgv({ ...a, naming: a.naming ?? (lang === "en" ? "export" : undefined) });
  let out = "";
  runCli(["--json", "--no-update-check", "--lang", lang, ...argv], {
    stdout: (s) => {
      out += s;
    },
    stderr: () => {},
  });
  // The working lives in the panel and on the web page's 计算过程 (2026-12-20/21
  // Eric): drop formulas and omit the parameterised web URL from the reply.
  const { formulas: _formulas, ...obj } = JSON.parse(out) as Record<string, unknown>;

  const basis = obj.basis as { ratedA?: number; maxA?: number; stepV?: number | null } | null | undefined;
  const parsedRange = a.range ? /^(\d+)\s*[/,-]\s*(\d+)$/.exec(a.range.trim()) : null;
  const tests: WithstandArgs = {};
  for (const { param, arg } of withstandFields) tests[arg] = a[param];
  const warnings = checkInputSanity({
    kind: a.kind === "auto" ? "auto" : "two_winding",
    phases: a.phases,
    mva: a.mva,
    hv: a.hv,
    mv: a.mv,
    kv: a.kv,
    iu: a.iu,
    osImax: a.os_imax,
    ust: a.ust,
    pm: a.pm,
    plus: parsedRange ? Number(parsedRange[1]) : undefined,
    minus: a.minus ?? (parsedRange ? Number(parsedRange[2]) : undefined),
    stepPct: a.step_pct,
    earthUm: a.earth_um ?? a.um,
    ...tests,
    octc: a.octc,
    calcRatedA: basis?.ratedA,
    calcMaxA: basis?.maxA,
    calcStepV: basis?.stepV,
  });
  return { obj, argv, lang, warnings: formatDataWarnings(warnings, lang) };
}

function reviewNotices(review: ReturnType<typeof reviewDuty> | undefined, lang: Lang, warnings: string[], notes: string[] = []) {
  const dataWarnings = [...warnings];
  const cage = review?.cageMismatch;
  if (cage) dataWarnings.push(lang === "zh"
    ? `指定 ${cage.requested} 笼，所列型号为 ${cage.actual} 笼。请核对开孔尺寸，未经确认不能替换。`
    : `Cage ${cage.requested} is required. The reference uses cage ${cage.actual}. Check the mounting opening before substitution.`);
  return {
    ...(dataWarnings.length ? { dataWarnings } : {}),
    cautions: [...new Set([...dataWarnings, ...notes, ...insulationWarnings(review?.insulation ?? [], lang === "zh")])],
  };
}

export function runSelect(a: SelectArgs): Record<string, unknown> {
  const { obj, argv, lang, warnings } = selectionContext(a);
  const extra = obj.resolved ? reviewSelection(argv, obj.modelExport as string | null, lang === "en") : {};
  const review = "review" in extra ? extra.review : undefined;
  const outside = review?.status === "outside";
  const baseCautions = Array.isArray(obj.cautions) ? (obj.cautions as string[]) : [];
  return {
    ...obj,
    ...extra,
    // Retain the stated-class reference for engineering, never a successful
    // recommendation or a panel link when a hard check failed.
    ...(outside ? outsideDuty(lang) : {}),
    ...(warnings.length || review ? reviewNotices(review, lang, warnings, extra.cautions ?? baseCautions) : {}),
    disclaimer: DISCLAIMER[lang],
    ...updateField(APP_VERSION),
  };
}

const STRUCTURE_ZH: Record<string, string> = {
  combined: "组合式",
  compound: "复合式",
  cage: "笼式",
  drum: "鼓式",
};

const MOUNT_EN: Record<string, string> = {
  in_tank: "in tank",
  on_tank: "on tank",
  external_compartment: "external compartment",
  dry_type: "dry-type transformer",
  reactor: "reactor",
};
const MOUNT_ZH: Record<string, string> = {
  in_tank: "箱内",
  on_tank: "箱顶",
  external_compartment: "外置",
  dry_type: "干式变压器",
  reactor: "电抗器",
};

/** The tap code of an on-load type: pitch, positions, mid positions, change-over. */
function tapCodeParts(code: string, lang: Lang, drum: boolean): Record<string, unknown> | null {
  const wg = /^(\d{2})(\d{2})([013])([WG0]?)$/.exec(code);
  if (wg) {
    const co = wg[4] || "0";
    const regulation =
      co === "W"
        ? lang === "zh" ? "正反调" : "reversing"
        : co === "G"
          ? lang === "zh" ? "粗细调" : "coarse-fine"
          : lang === "zh" ? "线性调" : "linear";
    return {
      contactPitch: Number(wg[1]),
      operatingPositions: Number(wg[2]),
      midPositions: Number(wg[3]),
      regulation,
      transformerTaps: transformerTapsFromCode(code),
    };
  }
  if (/^\d{1,2}$/.test(code)) return { operatingPositions: Number(code) };
  // CVT: contact pitch 09 + operating positions (brochure CVTIII-160D/12-0909).
  const cvt = /^(09)(0[1-9])$/.exec(code);
  if (cvt) {
    return {
      contactPitch: 9,
      operatingPositions: Number(cvt[2]),
      regulation: lang === "zh" ? "线性调" : "linear",
    };
  }
  const contact = /^(\d+)x(\d+)([A-E])?$/i.exec(code);
  if (contact) {
    return {
      contact: `${contact[1]}x${contact[2]}`,
      contactPitch: Number(contact[1]),
      operatingPositions: drum ? octcContactPositions(code) : wslOperatingPositions(code),
      ...(contact[3] ? { insulationLetter: contact[3].toUpperCase() } : {}),
    };
  }
  return null;
}

export function explainType(raw: string, langIn?: string, duty?: SelectArgs): Record<string, unknown> {
  const lang: Lang = langIn === "en" ? "en" : "zh";
  // A domestic name (VCM…, VCV-G…, CHVT…) reads as its export type (#110).
  const exportRaw = toExport(raw.trim());
  const parts = parseTypeString(exportRaw);
  if (!parts) {
    return {
      ok: false,
      version: APP_VERSION,
      input: raw,
      errors: [
        lang === "zh"
          ? "读不出这个型号。格式如 CV2III-350Y/72.5-10193W、3xCM2I-500/252D-10193W、WSLII-800D/72.5-6x5A。"
          : "Cannot read this type. Examples: CV2III-350Y/72.5-10193W, 3xCM2I-500/252D-10193W, WSLII-800D/72.5-6x5A.",
      ],
    };
  }
  const normalized = normalizeType(exportRaw);
  const series = SERIES.find((s) => s.code === (parts.family === "WDL" ? "WSL" : parts.family));
  const exists = commercialTypeExists(normalized);
  const notes: string[] = [];
  if (exists && parts.family === "WSL" && parts.currentA === 2500) {
    notes.push(lang === "zh" ? "清单有此规格，常规样本未列 2500 A，须工程确认。" :
      "Listed row only. The standard table omits 2500 A. Obtain engineering confirmation.");
  }
  const open = exists ? openConnection(normalized) : null;
  if (open) {
    notes.push(lang === "zh"
      ? `型号没写接法，请核实是 ${open[0]} 还是 ${open[1]}。`
      : `The connection letter is missing. Confirm whether it is ${open[0]} or ${open[1]}.`);
  }
  if (!series) {
    notes.push(lang === "zh" ? `不认识系列 ${parts.family}。` : `Unknown family ${parts.family}.`);
  } else if (lookupType(raw).reference) {
    notes.push(lang === "zh" ? "单相型号带 Y，目录写法不同。请核实原订货表和接线图，不要直接替换型号。" : "Nonstandard single-phase Y spelling. Verify the original specification and wiring before any substitution.");
  } else if (!exists) {
    notes.push(
      lang === "zh"
        ? "目录表或样本里没有这个型号组合；用 select_tap_changer 按工况重新选。"
        : "This combination is not in the brochure or catalogue list; select again from the duty with select_tap_changer.",
    );
  }
  return {
    ok: true,
    version: APP_VERSION,
    input: raw,
    normalized,
    ...(lookupType(raw).reference ? {catalogueReference:lookupType(raw).reference} : {}),
    ...(duty ? checkExistingType(raw, duty, lang) : {}),
    ...bothNames(normalized),
    inputNaming: exportRaw === raw.trim() ? "export" : "domestic",
    exists,
    ...(open ? { complete: false, candidates: open } : {}),
    family: series
      ? {
          code: parts.family,
          name: (lang === "zh" ? series.nameZh : series.nameEn).replace(/^WSL/, parts.family),
          structure: lang === "zh" ? STRUCTURE_ZH[series.structure] ?? series.structure : series.structure,
          dutyKind: series.dutyKind ?? "oltc",
          vacuum: series.vacuum,
          mounting: series.mounting.map((m) => (lang === "zh" ? MOUNT_ZH[m] : MOUNT_EN[m]) ?? m),
        }
      : null,
    units: parts.unitCount,
    phases: parts.phases,
    ...(series?.dutyKind === "octc" ? { wiring: parts.phases } : {}),
    currentA: parts.currentA,
    connection: parts.connection || null,
    umKv: parts.umKv,
    selectorGrade: parts.selectorSize || null,
    tapCode: parts.tapCode,
    tapCodeParts: tapCodeParts(parts.tapCode, lang, series?.structure === "drum"),
    notes,
    ...updateField(APP_VERSION),
  };
}

function checkExistingType(raw: string, duty: SelectArgs, lang: Lang) {
  const { obj, argv, warnings } = selectionContext({ ...duty, lang });
  if (!obj.resolved) return { review: obj, ...reviewNotices(null, lang, warnings) };
  // Never copy the automatic replacement's ratings or warnings to the existing unit.
  const details = reviewSelection(argv, raw, lang === "en", "existing");
  if (details.status === "unresolved") return { review: details, ...reviewNotices(null, lang, warnings, details.cautions) };
  const review = "review" in details ? details.review : undefined;
  return {
    review: review ?? { status: "unverified" },
    assumptions: obj.assumptions,
    ...reviewNotices(review, lang, warnings, details.cautions),
  };
}

function outsideDuty(lang: Lang) {
  return {
    ok: false,
    why: null,
    alts: [],
    umChoices: [],
    errors: [lang === "zh"
      ? "型号仅供核对，未通过工况复核。请核对未通过的项目后重新选型。"
      : "Reference only. The type failed the duty review. Resolve the failed checks before selecting again."],
  };
}

const INSTRUCTIONS = `OLTC / OCTC tap-changer type selection (package oltc-selector ${APP_VERSION}). No prices.
Use select_tap_changer to pick a type from the transformer duty, explain_type to read or check a type string.
When dataWarnings is present, highlight every item first and tell the user the customer-supplied parameters may be wrong before relying on the type.
When status is outside, never recommend the reference model. Report the failed checks and request confirmation. When status is unresolved, show the scenarios and ask for missing data. Never guess a tap or issue a type. For a proposed type pass duty to explain_type and report dataWarnings, cautions, review.pending, failures and wiring exceptions. Otherwise give: the type (model), why, every item in cautions, and every item in assumptions (the defaults that could change the type), and umChoices when present. Do not write out formulas, calculation steps, or web links yourself. Ask the user about any assumption that may be wrong, then call again with that parameter set. Never make up a type yourself. End with the disclaimer.
Errors name the CLI flag: --earth-um is the parameter earth_um, --iu is iu, and so on.
Names follow the language, as on the web page: in Chinese (lang zh) the domestic name first with the export name in brackets, e.g. VCV-GIII-350Y/72.5-10193W（出口型号 CV2III-350Y/72.5-10193W）; in English (lang en) the export name first with the domestic name in brackets, e.g. CV2III-350Y/72.5-10193W (domestic VCV-GIII-350Y/72.5-10193W). model is the first name; modelDomestic and modelExport give both. A type with only one name has one name (modelDomestic null); do not report that as missing. Never ask whether the job is domestic or export. Alternatives need only the first name. Set naming only when the user asks for the other name first.
型号名字和网页版一致：中文对话国内型号在前、出口型号放括号里，例如 VCV-GIII-350Y/72.5-10193W（出口型号 CV2III-350Y/72.5-10193W）；英文对话出口型号在前。只有一个名字的型号就给一个。不要问是国内还是出口项目。备选型号只给第一个名字。用户要求另一个名字在前时才设 naming。
选型结果必须连同 why、cautions（须注意）、assumptions（假定）一起告诉用户；若返回 dataWarnings（客户数据疑误），必须第一时间醒目提醒用户核实客户参数是否填错；有 umChoices 时列出各 Um 档型号。不要自己写公式、计算过程或附带网页链接。不要自己编型号。`;

export const SELECT_DESCRIPTION =
  "Pick the smallest catalogue on-load (OLTC) or off-circuit (OCTC) tap-changer type that covers a transformer duty. " +
  "Give either a tender line (line), or capacity and voltage (mva + kv, with tap), or current and Um (iu + um). " +
  "Returns model, why, alts, cautions, assumptions, and umChoices. " +
  "Relay the cautions and assumptions with the model; do not write out formulas or web links. " +
  "From an order specification or other tick-box form, use a value only when its box is ticked; if the ticks are missing or unclear, ask. " +
  "按变压器工况选有载/无载分接开关型号。返回型号、理由、须注意事项和假定，回答时转述，不要自己写公式、计算过程或附带网页链接。从订货规范等勾选表取数时，只用打了勾的那一项，看不清有没有勾就问用户。";

export const EXPLAIN_DESCRIPTION =
  "Read a tap-changer type string part by part (family, phases, current, connection, Um, selector grade, tap code) " +
  "and check that the type exists in the brochure or catalogue list (exists). " +
  "Supply duty to check a proposed OLTC or OCTC against the transformer. Review wiring exceptions and pending data. "+
  "解读分接开关型号的每一段，并检查目录里是否有这个型号。";

export const EXPLAIN_SHAPE = {
  duty: z.object(SELECT_SHAPE).strict().describe("Optional transformer duty, same fields as select_tap_changer. Check an existing OLTC or OCTC against these ratings.").optional(),
  type: z.string().describe('The type, e.g. "VCV-GIII-350Y/72.5-10193W" or "CV2III-350Y/72.5-10193W".'),
  lang: z.enum(["zh", "en"]).describe("Language. Default zh.").optional(),
};

declare const __MCP_PANEL_HTML__: string | undefined;

const APP_URI = "ui://oltc-selector/panel.html";
const APP_MIME = "text/html;profile=mcp-app";
const APP_RESOURCE_META = { ui: { prefersBorder: false } };
const APP_PANE_META = {
  ui: { resourceUri: APP_URI },
  "openai/outputTemplate": APP_URI,
  "com.google.antigravity/ui": {
    entrypoints: [{ type: "aux_pane", title: "开关选型", hideFloatingComposer: true }],
  },
};

const READ_PANEL_SHAPE = {
  web: z.string().describe('The form hash from the selector panel ("web=..." from the user\'s message).'),
  lang: z.enum(["zh", "en"]).describe("Language of the reasons and notes. Default zh.").optional(),
  naming: z.enum(["domestic", "export"]).describe("Which name comes first. Default follows lang.").optional(),
};

function hasAnyDutyArg(args: SelectArgs): boolean {
  return Object.entries(args).some(([k, v]) => v !== undefined && k !== "lang" && k !== "naming");
}

function getPanelHtml(): string {
  const envPath = process.env.OLTC_MCP_PANEL_HTML;
  if (envPath) {
    try {
      return readFileSync(envPath, "utf8");
    } catch {
      /* fall through to bundled html */
    }
  }
  if (typeof __MCP_PANEL_HTML__ === "string" && __MCP_PANEL_HTML__.length > 0) {
    return __MCP_PANEL_HTML__;
  }
  return "<!doctype html><html><body><p>OLTC Selector panel requires the bundled build (npm run pack:mcp).</p></body></html>";
}

export function readSelectorPanel(
  args: { web: string; lang?: Lang; naming?: Naming },
  opts: { includeUpdateCheck?: boolean } = {},
): Record<string, unknown> {
  const { includeUpdateCheck = true } = opts;
  const lang: Lang = args.lang === "en" ? "en" : "zh";
  const naming: Naming = isNaming(args.naming) ? args.naming : lang === "en" ? "export" : "domestic";
  const decoded = decodePanelForm(args.web);
  if (!decoded) {
    return {
      ok: false, version: APP_VERSION, model: null, naming, lang,
      errors: [lang === "en" ? "Invalid panel data. Send the form again from the panel." : "面板参数无效，请从面板重新发送。"],
      disclaimer: DISCLAIMER[lang],
      ...(includeUpdateCheck ? updateField(APP_VERSION) : {}),
    };
  }
  const { form } = decoded;
  const sized = formSelectInput(form);
  if (!sized.ok) {
    const why =
      "msgKey" in sized
        ? sized.msgKey === "kBelowOne"
          ? lang === "en"
            ? "Current safety factor must be at least 1."
            : "电流安全系数须不小于 1。"
          : lang === "en"
            ? "Enter transformer power (MVA)."
            : "请填写变压器容量（MVA）。"
        : lang === "en"
          ? (sized.duty.errorEn ?? "")
          : (sized.duty.errorZh ?? sized.duty.errorEn ?? "");
    return {
      ok: false,
      version: APP_VERSION,
      model: null,
      naming,
      lang,
      errors: [why || (lang === "zh" ? "面板参数不完整。" : "Incomplete selector panel form.")],
      web: args.web,
      disclaimer: DISCLAIMER[lang],
      ...(includeUpdateCheck ? updateField(APP_VERSION) : {}),
    };
  }
  const out = selectOltc(sized.input, true);
  const best = out.results[0];
  const name = (m: string) => displayModel(m, naming);
  const dutyCautions = lang === "en" ? sized.duty.cautionsEn : sized.duty.cautionsZh;
  const stepNote =
    form.kind === "auto" &&
    (form.tapPoint === "neutral" || form.tapPoint === "auto_junction" || form.tapPoint === "auto_mv_line") &&
    !form.stepStated
      ? lang === "en"
        ? "Step size defaulted to 1.25%."
        : "未填单次调节比例，已自动按 1.25% 计算。"
      : null;
  const bestCautions = best ? (lang === "en" ? best.cautionsEn : best.cautionsZh) : [];
  const change = best && classChangeNote(form.earthUm || sized.input.umKv, best.umKv, lang === "en", bestCautions);
  const cautions = [...dutyCautions, ...(stepNote ? [stepNote] : []), ...bestCautions, ...(change ? [change] : [])];
  const review = best ? reviewFormModel(form, sized.input, sized.duty, best.model, lang) : null;
  const warnings = formatDataWarnings(checkFormSanity(form, sized.duty), lang);
  return {
    ok: best != null,
    ...(review ? { review, status: review.status } : {}),
    version: APP_VERSION,
    naming,
    lang,
    model: best ? name(best.model) : null,
    ...(best ? bothNames(best.model) : { modelExport: null, modelDomestic: null }),
    alts: out.results.slice(1, 4).map((r) => name(r.model)),
    throughCurrentA: sized.input.throughCurrentA,
    umKv: sized.input.umKv,
    stepVoltageV: sized.input.stepVoltageV ?? null,
    why: best ? (lang === "en" ? best.reasonsEn : best.reasonsZh) : [],
    ...reviewNotices(review, lang, warnings, cautions),
    errors: lang === "en" ? out.errorsEn : out.errorsZh,
    ...(review?.status === "outside" ? outsideDuty(lang) : {}),
    web: args.web,
    disclaimer: DISCLAIMER[lang],
    ...(includeUpdateCheck ? updateField(APP_VERSION) : {}),
  };
}

/** Neither plugin should open a panel that recommends a different contact. */
const checksStep = (r: Record<string, unknown>): boolean =>
  !!(r.review as { checks?: { key: string }[] } | undefined)?.checks?.some((c) => c.key === "V");

export function selectionPanelHash(args: SelectArgs, result: Record<string, unknown>): string {
  if (result.ok === false) return "";
  const web = webHashFromArgv(selectArgv(args));
  if (!web) return "";
  // The page must give the same type from the same known values (#172): no link
  // rather than a page that works out a step voltage nobody stated.
  const panel = readSelectorPanel({ web }, { includeUpdateCheck: false });
  if (!panel.ok || panel.modelExport !== result.modelExport) return "";
  return checksStep(panel) === checksStep(result) ? web : "";
}

function asResult(obj: Record<string, unknown>, structured?: Record<string, unknown>) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(obj, null, 2) }],
    structuredContent: structured ?? obj,
    isError: obj.ok === false,
  };
}

export function createOltcServer(): McpServer {
  const server = new McpServer(
    { name: "oltc-selector", version: APP_VERSION },
    { instructions: INSTRUCTIONS },
  );

  server.registerResource(
    "oltc-selector-panel",
    APP_URI,
    {
      title: "OLTC Selector Panel",
      description: "Offline interactive OLTC/OCTC tap-changer selector panel",
      mimeType: APP_MIME,
      _meta: APP_RESOURCE_META,
    },
    async () => ({
      contents: [
        {
          uri: APP_URI,
          mimeType: APP_MIME,
          text: getPanelHtml(),
          _meta: APP_RESOURCE_META,
        },
      ],
    }),
  );

  server.registerTool(
    "select_tap_changer",
    {
      title: "Select a tap-changer type",
      description: SELECT_DESCRIPTION,
      inputSchema: SELECT_SHAPE,
      annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
      _meta: APP_PANE_META,
    },
    async (rawArgs) => {
      const args = (rawArgs ?? {}) as SelectArgs;
      const lang: Lang = args.lang === "en" ? "en" : "zh";
      if (!hasAnyDutyArg(args)) {
        const empty = {
          ok: true,
          version: APP_VERSION,
          model: null,
          naming: args.naming ?? (lang === "en" ? "export" : "domestic"),
          lang,
          web: "",
        };
        return {
          content: [{ type: "text" as const, text: "Opened OLTC Selector panel." }],
          structuredContent: empty,
        };
      }
      const result = runSelect(args);
      const web = selectionPanelHash(args, result);
      const out = asResult(result, { ...result, web, lang });
      // A second, small text block with the page form: Claude Code's sidebar
      // hook reads it (plugins/oltc-selector/sidebar), as a host may pass the
      // text alone. The first block stays the CLI's answer.
      if (web) {
        const naming = (result.naming as string | undefined) ?? (lang === "en" ? "export" : "domestic");
        out.content.push({ type: "text" as const, text: JSON.stringify({ ok: true, model: result.model ?? null, web, lang, naming }) });
      }
      return out;
    },
  );

  server.registerTool(
    "read_selector_panel",
    {
      title: "Read OLTC Selector panel",
      description:
        "Read the form hash (web=...) sent back from the OLTC selector panel and return the current type, reasons and cautions.",
      inputSchema: READ_PANEL_SHAPE,
      annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
      _meta: { ui: { resourceUri: APP_URI } },
    },
    async (args) => {
      const out = readSelectorPanel(args as { web: string; lang?: Lang; naming?: Naming });
      const { web: _web, ...forModel } = out;
      return asResult(forModel, out);
    },
  );

  server.registerTool(
    "explain_type",
    {
      title: "Explain a tap-changer type",
      description: EXPLAIN_DESCRIPTION,
      inputSchema: EXPLAIN_SHAPE,
      annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
    },
    async ({ type, lang, duty }) => asResult(explainType(type, lang, duty)),
  );

  return server;
}

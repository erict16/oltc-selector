import { conflictingDuty } from "./transformer";
import { similarOrders } from "./localCases";
import { TERTIARY_NOTE, cliDuty, cliTapPoint, cliToSelectInput, isFurnace, parseCliArgs, tertiaryNeedsCurrent, specialDutyNotes, unitMvaClash } from "./cli";
import { SERIES } from "./catalog";
import { dutyNotes } from "./engine";
import { lookupType, reviewDuty } from "./dutyReview";
import { parseTypeString } from "./parseType";
import { octcRangeKv } from "./octcRules";
import { typeReviewNote } from "./factoryReview";

// Keep the OS pair and the unmodified calculation separate. In particular
// never turn two different winding arrangements into one switching duty.
export function reviewSelection(
  argv: string[],
  model: string | null,
  en: boolean,
  source: "selection" | "existing" = "selection",
) {
  const a = parseCliArgs(argv);
  const d = cliDuty(a);
  const auto = a.kind === "auto" && !!a.mva;
  // Most autotransformer lines are regulated at the series winding's MV end
  // and are sized that way with a caution. Stop only when the text speaks of
  // the neutral, which may mean the neutral itself or the winding's neutral
  // side (e.g. 83.3 MVA reference): the two give very different duties.
  const lineIdx = argv.indexOf("--line");
  const lineText = lineIdx >= 0 ? (argv[lineIdx + 1] ?? "") : "";
  const missingCurrent = tertiaryNeedsCurrent(a);
  const clash = unitMvaClash(a);
  const uncertain =
    !a.typed?.has("--tap") &&
    (/\bneutral[\s‐‑–-]*side\b|中性点侧/i.test(lineText) ||
      (auto && !a.given.has("tap") && /neutral|中性点/i.test(lineText)));
  const base = cliDuty({ ...a, osImax: undefined, ust: undefined });
  const conflict =
    !a.octc && !!a.mva &&
    conflictingDuty(base, a.osImax, a.ust, a.given.has("stepPct"), auto, isFurnace(a));
  if (uncertain || conflict || missingCurrent || clash) {
    const taps = auto
      ? a.line?.tapIndex === 1 || a.regulates === "mv"
        ? (["auto_mv_line", "neutral"] as const)
        : (["auto_junction", "neutral"] as const)
      : uncertain
        ? (["neutral", "winding_mid"] as const)
        : [cliTapPoint(a)];
    const scenarios = taps.flatMap((tap) => {
      const b = cliDuty({
        ...a,
        tap,
        regulates: a.regulates ?? (a.line?.tapIndex === 1 ? "mv" : "hv"),
        osImax: undefined,
        ust: undefined,
      });
      if (!b?.ok) return [];
      return [
        {
          tap,
          currentA: +b.maxA.toFixed(1),
          stepV: b.stepV == null ? null : +b.stepV.toFixed(1),
          ...(b.common
            ? {
                regulates: b.common.regulates,
                estimate: en
                  ? "average turns per step at extreme flux"
                  : "按极端磁通下的每级平均匝数估算",
              }
            : {}),
        },
      ];
    });
    const errors = [
      ...(missingCurrent ? [en ? TERTIARY_NOTE.en : TERTIARY_NOTE.zh] : []),
      ...(clash ? [en ? clash.en : clash.zh] : []),
      ...(uncertain
        ? [
            en
              ? "Confirm where the regulating winding is connected."
              : auto
                ? "还不清楚开关接在哪里，请提供自耦变压器的绕组接线图。"
                : "还不清楚开关接在中性点还是绕组中部，请提供变压器绕组接线图。",
          ]
        : []),
      ...(conflict
        ? [
            en
              ? "The OS and calculated duties disagree. Verify the tap table and flux regulation."
              : "订货表上的数值和计算结果对不上，请核对调压方式和各档数据。",
          ]
        : []),
    ];
    return {
      ok: false,
      status: "unresolved",
      model: null,
      modelDomestic: null,
      modelExport: null,
      alts: [],
      umChoices: [],
      basis: null,
      resolved: null,
      why: null,
      assumptions: [],
      errors,
      cautions: errors,
      scenarios: missingCurrent || clash ? [] : scenarios,
      stated: { currentA: a.osImax, stepV: a.ust },
      request: en
        ? "Please provide the winding connection diagram, flux regulation method, current and step voltage at each tap, and earth and internal insulation requirements (AC and LI)."
        : "请提供绕组接线图、调压方式、各分接电流和级电压，以及对地和纵绝缘耐压要求（工频与雷电冲击）。",
    };
  }
  if (!model) return {};
  // An order may write the three switches of a bank as one type, 3×…I.
  const bank = source === "existing" && a.bankPhases === "III" && /^3\s*[x×]/i.test(model);
  const input = { ...cliToSelectInput(a), ...(bank ? { phases: "III" as const } : {}) };
  const review = reviewDuty(
    input,
    model,
    en ? "en" : "zh",
    !!d?.umAssumed,
    !!d?.common || !!d?.junctionMv,
    { systemFloorKv: d?.systemFloorKv, statedTapTable: a.osImax != null && a.osImax > 0 && a.ust != null && a.ust > 0 },
  );
  const history = review && !a.octc
    ? similarOrders(
        model,
        input.throughCurrentA,
        input.stepVoltageV,
        input.plusMinusSteps,
      )
    : [];
  // What the typed type itself has to clear with the factory on this duty.
  const factory = source === "existing" ? typeReviewNote(model, input) : null;
  // The special duty's lines are worked out on that type too, never copied from the replacement.
  const read = source === "existing" ? parseTypeString(lookupType(model).original) : null;
  const series = read && SERIES.find((s) => s.code === (read.family === "WDL" ? "WSL" : read.family));
  const special = !read || !series ? [] : [
    ...(input.dutyKind === "octc" ? [] : dutyNotes(input, series, read.umKv, read.currentA).map((n) => (en ? n.en : n.zh))),
    ...specialDutyNotes(a.line?.specialDuty, input, en),
  ];
  // a was not stated: its figure in the check is the program's own, so say where it comes from.
  const across = read && input.dutyKind === "octc" && !input.acrossTapPfKv ? review?.checks.find((c) => c.key === "a_AC" && !c.pass) : undefined;
  const range = across && read ? Math.round(octcRangeKv(input, read.phases) * 10) / 10 : 0;
  const own = [
    ...(across ? [en
      ? `AC withstand across the tap winding is too low: this type holds ${across.limit} kV, and twice the ${range} kV across it in service is ${across.required} kV. None was stated: ask the customer for it.`
      : `调压绕组首末端工频耐压不够：此型号 ${across.limit} kV，按两端运行电压 ${range} kV 的 2 倍要 ${across.required} kV。客户没有给这个值，请核实。`] : []),
    ...((en ? d?.cautionsEn : d?.cautionsZh) ?? []),
    ...(factory ? [en ? factory.en : factory.zh] : []),
    ...special,
  ];
  return review
    ? {
        review: history.length ? { ...review, history } : review,
        status: review.status,
        // An existing type shares the transformer duty, not the replacement's own cautions.
        ...(source === "existing" && (d || own.length) ? { cautions: own } : {}),
      }
    : {};
}

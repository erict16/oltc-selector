import { conflictingDuty } from "./transformer";
import { similarOrders } from "./localCases";
import { cliDuty, cliTapPoint, cliToSelectInput, parseCliArgs } from "./cli";
import { reviewDuty } from "./dutyReview";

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
  const loaded = a.tertiaryLoaded ||
    /(?:第三|三次|三|第3)绕组\s*(?:持续|连续|正常|长期|已|同时|实际|运行中|需|将|仍)?(?:带负荷|带负载|带载|负载运行|接负荷|有负荷)|\btertiary(?:\s+winding)?(?:\s+is)?(?:\s+continuously)?\s+(?:loaded|under load|carries load)\b|(?<!not )\bloaded tertiary\b/i.test(lineText);
  const missingCurrent = auto && cliTapPoint(a) === "neutral" && loaded && !(a.osImax && a.osImax > 0);
  const uncertain =
    !a.typed?.has("--tap") &&
    (/\bneutral[\s‐‑–-]*side\b|中性点侧/i.test(lineText) ||
      (auto && !a.given.has("tap") && /neutral|中性点/i.test(lineText)));
  const base = cliDuty({ ...a, osImax: undefined, ust: undefined });
  const conflict =
    !a.octc && !!a.mva &&
    conflictingDuty(base, a.osImax, a.ust, a.given.has("stepPct"), auto);
  if (uncertain || conflict || missingCurrent) {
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
      ...(missingCurrent ? [en
        ? "The tertiary carries load. Obtain the manufacturer's maximum through-current over all taps before selecting."
        : "第三绕组带载，请提供厂家确认的各档最大通过电流后再选型。"] : []),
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
      scenarios: missingCurrent ? [] : scenarios,
      stated: { currentA: a.osImax, stepV: a.ust },
      request: en
        ? "Please provide the winding connection diagram, flux regulation method, current and step voltage at each tap, and earth and internal insulation requirements (AC and LI)."
        : "请提供绕组接线图、调压方式、各分接电流和级电压，以及对地和纵绝缘耐压要求（工频与雷电冲击）。",
    };
  }
  if (!model) return {};
  const input = cliToSelectInput(a);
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
  return review
    ? {
        review: history.length ? { ...review, history } : review,
        status: review.status,
        // An existing type shares the transformer duty, not the replacement's own cautions.
        ...(source === "existing" && d ? { cautions: en ? d.cautionsEn : d.cautionsZh } : {}),
      }
    : {};
}

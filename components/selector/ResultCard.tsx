"use client";

import { InsulationTable } from "./InsulationTable";
import Link from "next/link";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from "react";
import {
  ArrowRightIcon,
  CircleCheckIcon,
  CircleAlertIcon,
  TriangleAlertIcon,
  SquarePenIcon,
  ShieldCheckIcon,
} from "@/components/icons";
import { TransformerSketch } from "@/components/TransformerPicker";
import { displayModel } from "@/lib/domesticModel";
import { usePanelAddress } from "@/lib/embed";
import { useTypeNaming } from "@/lib/typeNaming";
import { showsMinimumLabel } from "@/lib/engine";
import { isOctc as formIsOctc, noSteps, stepsLabel, type FormState } from "@/lib/formState";
import { t, type Lang } from "@/lib/i18n";
import type { TapPoint } from "@/lib/transformer";
import { SwapArrows } from "./SwapArrows";
import { CopyButton } from "./CopyButton";
import { cx } from "./fields";
import { BasisTable, ModelSpec, TypeSegments, modelNodes, pageSettled, typeTokenSpans } from "./resultParts";
import { getLatestFormHash } from "./useFormUrl";
import type { Selection } from "./useSelection";
import { webFormulaSteps } from "@/lib/working";
import { Working } from "./Working";

// Keep the delayed announcement from rebuilding the result and its KaTeX markup.
function ResultAnnouncement({ liveText }: { liveText: string }) {
  // Screen readers hear the type once typing settles, not on every keystroke.
  const [announced, setAnnounced] = useState("");
  useEffect(() => {
    const id = setTimeout(() => setAnnounced(liveText), 700);
    return () => clearTimeout(id);
  }, [liveText]);
  return <p className="sr-only" aria-live="polite" aria-atomic="true">{announced}</p>;
}

function LegalLinks({ lang }: { lang: Lang }) {
  const address = usePanelAddress(getLatestFormHash());
  return (
    <nav className="no-print" aria-label={t(lang, "navTerms")}>
      <Link href={`/terms/${address}`}>{t(lang, "navTerms")}</Link>
      <Link href={`/privacy/${address}`}>{t(lang, "navPrivacy")}</Link>
    </nav>
  );
}

/** The result: type, its coded parts, cautions, loads, sketch, ratings, alternatives. */
export function ResultCard({
  lang,
  form,
  sel,
  cardRef,
  onEarth,
  onTap,
  onPickModel,
  copiedModel,
  copyModel,
  onForm,
}: {
  lang: Lang;
  form: FormState;
  sel: Selection;
  onEarth: () => void;
  cardRef: RefObject<HTMLElement | null>;
  onTap: (p: TapPoint) => void;
  /** Puts a type from 其他可选 on the card. */
  onPickModel: (model: string) => void;
  /** What shows 已复制 just now. */
  copiedModel: string | null;
  copyModel: (text: string) => void;
  /** Puts a changed form in force. */
  onForm: (f: FormState) => void;
}) {
  const { input, kind, tapPoint, winding, windingRatedKv, hvKv, mvKv, currentMode } = form;
  const naming = useTypeNaming(lang);
  const {
    sized,
    primary,
    loose,
    alts,
    roomy,
    tight,
    firstModel,
    duty,
    derivedA,
    pickedDutyA,
    pickedStepV,
    cautions,
    emptyKey,
    emptyNotes,
    liveText,
  } = sel;
  const isOctc = formIsOctc(form);
  // 其他可选 is always open (2026-12-11 Eric). On a wide screen spare
  // window height goes to the sketch; the list adds its own height to the
  // card, so it grows downward instead of taking the sketch's room.
  const altsListRef = useRef<HTMLUListElement | null>(null);
  // A type picked from 其他可选 rises into place (2026-12-12 Eric: "点击之后也有个动画").
  const [pickedModel, setPickedModel] = useState<string | null>(null);
  const [hoveredSeg, setHoveredSeg] = useState<string | null>(null);
  const hasAlts = primary != null && alts.length > 0;
  // Estimate SSR height (~57 px per row + 8 px bottom padding) so the sketch
  // box already starts at its final height on first paint instead of growing.
  const [altsExtra, setAltsExtra] = useState(() => (hasAlts ? alts.length * 57 + 8 : 0));
  useLayoutEffect(() => {
    const el = altsListRef.current;
    if (!hasAlts || !el) {
      setAltsExtra(0);
      return;
    }
    const measure = () => setAltsExtra(el.offsetHeight);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [hasAlts, alts.length]);
  const needsData = !!(sel.earthPrompt || sel.checkPrompt);
  const rawAlerts = cautions;
  // Put the tie-in resistor inquiry note last so immediate insulation / duty cautions read first.
  const isTieInNote = (s: string) =>
    /电位电阻|tie-in resistor|điện trở ghim thế|resistencia de fijación|potansiyel direnci|resistor pengikat/i.test(s);
  const alerts = [
    ...rawAlerts.filter((a) => !isTieInNote(a)),
    ...rawAlerts.filter(isTieInNote),
  ];
  const waiting = !primary && emptyKey === "needInput";
  const steps = useMemo(() => (primary && sized ? webFormulaSteps(duty, sized, primary) : []), [duty, sized, primary]);
  return (
    <>
      <section
        ref={cardRef}
        tabIndex={-1}
        aria-label={t(lang, "resultAria")}
        className="plate focus:outline-none"
        style={{ "--alts-extra": `${altsExtra}px` } as CSSProperties}
      >
        <ResultAnnouncement liveText={liveText} />
        <div className={cx("plate-top px-5 pt-5 sm:px-8 sm:pt-8", primary ? "plate-hero" : waiting || sel.bare ? "pb-8 sm:pb-10" : "pb-5")}>
          {waiting ? (
            <WaitList lang={lang} form={form} note={sel.linkNote} />
          ) : !primary ? (
            <div>
              <span className="plate-badge is-none">
                <CircleAlertIcon width={15} height={15} aria-hidden />
                {t(lang, emptyKey)}
              </span>
              {emptyNotes.map((e) => <p key={e} className="none-why">{e.replace(/(\d) (?=(?:A|k?V|[kM]VA)(?![A-Za-z]))/g, "$1\u00a0")}</p>)}
              {sel.nearby.length ? (
                <>
                  <h3 className="none-head">{t(lang, sel.nearby.some((n) => n.contact) ? "changeMore" : "changeOne")}</h3>
                  <ul>
                    {sel.nearby.map((n) => {
                      const shown = displayModel(n.model.model, naming);
                      const colon = lang === "zh" ? "：" : ": ";
                      const change = [`${t(lang, n.label)}${colon}${n.value === "III" ? "III" : t(lang, n.value)}`,
                        ...(n.contact ? [`${t(lang, "octcContact")}${colon}${n.contact}`] : [])].join(lang === "zh" ? "，" : ", ");
                      return (
                        <li key={n.model.model} className="none-row">
                          <span className="none-change">{change}</span>
                          <span translate="no" className="plate-type none-type">{modelNodes(shown)}</span>
                          <button type="button" className="alt-use no-print" onClick={() => onForm(n.form)} aria-label={`${change}, ${shown}`}>
                            <SwapArrows className="alt-pick-icon h-[15px] w-[15px] shrink-0" strokeWidth={1.35} />
                            <span className="alt-word">{t(lang, "switchShort")}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </>
              ) : null}
            </div>
          ) : (
            <>
              <div className={cx("result-status", needsData && "result-status-pair")}>
                <div className="result-badges">
                  {!needsData && <span className={cx("plate-badge", !showsMinimumLabel(loose) && "is-roomy")}>
                    {loose && <ShieldCheckIcon width={15} height={15} aria-hidden />}
                    {t(lang, showsMinimumLabel(loose) ? "recommended" : "allRound")}
                  </span>}
                  {sel.checkPrompt && <span className="plate-badge result-data-note">
                    <CircleAlertIcon width={15} height={15} aria-hidden />{sel.checkPrompt}
                  </span>}
                  {sel.earthPrompt && <button type="button" onClick={onEarth} className="plate-badge result-data-note">
                    <CircleAlertIcon width={15} height={15} aria-hidden />
                    {sel.earthPrompt}
                  </button>}
                </div>
                <span className="no-print flex flex-wrap items-center gap-2">
                  <CopyButton
                    lang={lang}
                    labelled
                    copied={copiedModel === displayModel(primary.model, naming)}
                    onCopy={() => copyModel(displayModel(primary.model, naming))}
                  />
                </span>
              </div>
              <RollingType
                text={displayModel(primary.model, naming)}
                picked={pickedModel === primary.model}
                model={primary}
                activeSeg={hoveredSeg}
                onHover={setHoveredSeg}
                className="plate-type plate-fit mt-[1.375rem] text-[clamp(1.375rem,6vw,1.875rem)] leading-[1.15] font-semibold tracking-[-0.025em] text-[var(--color-ink)] lg:text-[clamp(1.625rem,2.6vw,2.375rem)]"
              />
              {/* 2026-12-13 Eric: a new result comes in moving (2026-12-15: no fade), so a change the AI makes
                  in the plugin panel is seen (the type above, the loads' bars
                  slide, the data and sketch below). */}
              <TypeSegments
                lang={lang}
                r={primary}
                shown={displayModel(primary.model, naming)}
                activeSeg={hoveredSeg}
                onHover={setHoveredSeg}
              />
            </>
          )}
        </div>

        {/* Nothing to show until the duty is filled in: no empty loads, no
            sketch (2026-12-12 Eric: "没填的时候为什么有接线方式图纸"). */}
        {waiting || sel.bare ? null : (
        <div className="plate-body">
        <div className="plate-mid px-5 py-6 sm:px-8">
          <div className="plate-facts">
            <BasisTable
              lang={lang}
              duty={duty}
              dutyA={pickedDutyA ?? (currentMode === "capacity" ? derivedA : input.throughCurrentA)}
              stepV={pickedStepV || (emptyKey === "needMore" ? (sel.ustV ?? 0) : 0)}
              model={primary}
              short={sized}
              octc={isOctc}
              furnace={!isOctc && !!input.furnace}
              limits={sel.result.limits}
            />
            {/* The type's own data. It was a band under the sketch until
                2026-11-14 01:24 and was taken out as clutter; Eric missed it
                the same day. It sits in the room under the loads now. */}
            {primary ? (
              <ModelSpec lang={lang} r={primary} dutyMounting={input.mounting} hideRatings inline />
            ) : null}
          </div>
          <div className="stage-sketch">
            <TransformerSketch
              lang={lang}
              kind={kind}
              tapPoint={tapPoint}
              winding={winding}
              tapKv={windingRatedKv}
              hvKv={hvKv}
              mvKv={mvKv}
              onTap={onTap}
              octc={isOctc}
            />
          </div>
        </div>

        {primary && sized && sel.review && <InsulationTable lang={lang} rows={sel.review.insulation}
          model={primary} input={sized} earthUm={form.earthUm} />}

        {alerts.length > 0 ? (
          <ul className="caution-list">
            {alerts.map((c) => (
              <li key={c} className="caution-item">
                <TriangleAlertIcon
                  className="mt-[2px] h-4 w-4 shrink-0 text-[var(--color-warn)]"
                  strokeWidth={1.75}
                  aria-hidden
                />
                <span>{c}</span>
              </li>
            ))}
          </ul>
        ) : null}

        {primary ? <Working lang={lang} steps={steps} /> : null}

        {/* At the card's foot (2026-11-17 Eric). The card now moves with the
            page as one piece, so opening it adds height below and takes no
            room from the sketch. */}
        {hasAlts ? (
          <div className="plate-alts">
            {/* 2026-12-21 Eric (设计的还是不行…不要重复设计): one caption, rows on
                hairlines, and one control per row: 换用 and copy joined in a
                single framed group, drawn like 复制型号. No count, no row hover,
                no second pill style. */}
            {/* 2026-12-21 Eric: the 600 A · 72.5 kV line only repeated the name,
                and a two-tone name (shared parts grey, change in ink) read as a
                bug (这个600怎么颜色不一样). The name stands alone, in one ink. */}
            <h3 className="alts-head px-5 sm:px-8">{t(lang, "otherOptsTitle")}</h3>
                <ul ref={altsListRef} className="alts-list px-5 sm:px-8">
                  {alts.map((r) => {
                    const shown = displayModel(r.model, naming);
                    const safe = roomy.has(r.model);
                    return (
                      <li key={r.model}>
                        <div className="alt-row flex items-center gap-4">
                          <div className="min-w-0 flex-1">
                            <span className="alt-fit flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1">
                              <span
                                translate="no"
                                style={{ "--chars": shown.length } as CSSProperties}
                                className="plate-type min-w-0 text-[0.9375rem] leading-snug text-[var(--color-ink)]"
                              >
                                {modelNodes(shown)}
                              </span>
                              {safe || (r.model === firstModel && tight.has(r.model)) ? (
                                <span
                                  className={cx("plate-badge plate-badge-sm shrink-0", safe && "is-roomy")}
                                  title={safe ? t(lang, "allRound") : undefined}
                                >
                                  {safe ? (
                                    <ShieldCheckIcon className="h-[13px] w-[13px]" strokeWidth={2} aria-hidden />
                                  ) : null}
                                  {/* Phones keep the shield and its ground only (2026-12-12 Eric). */}
                                  <span className={safe ? "alt-word" : undefined}>
                                    {t(lang, safe ? "allRound" : "recommended")}
                                  </span>
                                </span>
                              ) : null}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setPickedModel(r.model);
                              onPickModel(r.model);
                              const reduce =
                                typeof window !== "undefined" &&
                                window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                              const behavior: ScrollBehavior = reduce ? "auto" : "smooth";
                              const pane = cardRef.current?.closest<HTMLElement>(".result-pane");
                              if (pane && window.innerWidth >= 1024 && pane.scrollTop > 0) {
                                pane.scrollTo({ top: 0, behavior });
                              } else {
                                cardRef.current?.scrollIntoView({ behavior, block: "start" });
                              }
                            }}
                            title={t(lang, "useThisType")}
                            aria-label={`${t(lang, "useThisType")} ${shown}`}
                            className="alt-use no-print"
                          >
                            <SwapArrows className="alt-pick-icon h-[15px] w-[15px] shrink-0" strokeWidth={1.35} />
                            <span className="alt-word">{t(lang, "switchShort")}</span>
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
          </div>
        ) : null}
        </div>
        )}
        <div className="plate-foot">
          <p>{t(lang, "disclaimer")}</p>
          {process.env.NEXT_PUBLIC_OFFLINE_PANEL === "1" ? null : <LegalLinks lang={lang} />}
        </div>
      </section>
    </>
  );
}

/** The rows a type needs, with what is in them. */
function waitRows(lang: Lang, form: FormState): { label: string; value: string | null }[] {
  const kv = (n: number) => (n > 0 ? `${n} kV` : null);
  const voltage =
    form.kind === "auto"
      ? [
          { label: t(lang, "hvKv"), value: kv(form.hvKv) },
          { label: t(lang, "mvKv"), value: kv(form.mvKv) },
        ]
      : [{ label: t(lang, "umWinding"), value: kv(form.windingRatedKv) }];
  const duty =
    form.currentMode === "capacity"
      ? { label: t(lang, form.singleUnit ? "transformerMvaUnit" : form.input.phases === "I" ? "transformerMvaBank" : "transformerMva"), value: form.transformerMva > 0 ? `${form.transformerMva} MVA` : null }
      : {
          label: t(lang, form.currentBasis === "rated" ? "basisRated" : "basisLowest"),
          value: form.input.throughCurrentA > 0 ? `${form.input.throughCurrentA} A` : null,
        };
  return [...voltage, duty, ...(noSteps(form) ? [{ label: t(lang, stepsLabel(form)), value: null }] : [])];
}

/** Takes the person to a row of the form by its label and opens it. */
function goToRow(label: string) {
  const row = [...document.querySelectorAll<HTMLElement>(".form-row")].find(
    (r) => r.querySelector(".form-label")?.textContent === label,
  );
  const control = row?.querySelector<HTMLElement>("input, button, select");
  if (!row || !control) return;
  row.scrollIntoView({ block: "center", behavior: "smooth" });
  control.focus({ preventScroll: true });
  if (control.tagName !== "INPUT" || control.getAttribute("role") === "combobox") control.click();
}

/**
 * The duty is not filled in yet (2026-12-12 Eric: "太简陋了，而且要说明哪里
 * 没填全"): the rows a type needs, each filled one ticked with its value, each
 * empty one a way to it. No loads or sketch until there is something to show.
 */
function WaitList({ lang, form, note }: { lang: Lang; form: FormState; note: string | null }) {
  const rows = waitRows(lang, form);
  return (
    <div className="plate-wait">
      <span className="plate-wait-icon" aria-hidden>
        <SquarePenIcon className="h-5 w-5" />
      </span>
      <p className="plate-wait-title">{t(lang, "needInput")}</p>
      {note ? <p className="none-why">{note}</p> : null}
      <ul className="plate-wait-list">
        {rows.map((r) => (
          <li key={r.label}>
            {r.value != null ? (
              <div className="plate-wait-row is-done">
                <CircleCheckIcon className="plate-wait-mark h-5 w-5" aria-hidden />
                <span className="plate-wait-k">{r.label}</span>
                <span className="plate-wait-v">{r.value}</span>
              </div>
            ) : (
              <button type="button" className="plate-wait-row is-todo" onClick={() => goToRow(r.label)}>
                <span className="plate-wait-dot" aria-hidden />
                <span className="plate-wait-k">{r.label}</span>
                <span className="plate-wait-go">
                  {t(lang, "fillIn")}
                  <ArrowRightIcon className="h-3.5 w-3.5" aria-hidden />
                </span>
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** How long one character takes to roll, max step between two, and total wave cap. */
const ROLL_MS = 380;
const ROLL_PICKED_MS = 460;
const ROLL_STEP_MS = 18;
const ROLL_WAVE_CAP_MS = 120;

/**
 * Only what changed in the type moves (2026-12-15 Eric: "自然过渡"). The
 * designation is matched by its coded parts (family - current / Um - tap) so
 * unchanged parts like /72.5 or -10193W stay anchored even when the family
 * changes length. Each changed character glides up in place with a soft
 * cross-fade — old up and out, new up and in — with no empty frame. Once it
 * settles, the type is plain text again, so it wraps and copies as before.
 */
function RollingType({
  text,
  picked,
  model,
  activeSeg,
  onHover,
  className,
}: {
  text: string;
  picked: boolean;
  model: NonNullable<Selection["primary"]>;
  activeSeg: string | null;
  onHover: (id: string | null) => void;
  className: string;
}) {
  const [roll, setRoll] = useState<{ from: string | null; to: string; n: number }>({
    from: null,
    to: text,
    n: 0,
  });
  // A new text starts its roll in the same render: no frame of the old one.
  if (roll.to !== text) setRoll({ from: pageSettled() ? roll.to : null, to: text, n: roll.n + 1 });
  const tokens = roll.from != null ? diffModel(roll.from, roll.to) : null;
  const rolling = tokens?.filter((tok) => tok.kind === "roll").length ?? 0;
  const stepMs = rolling <= 1 ? 0 : Math.min(ROLL_STEP_MS, Math.round(ROLL_WAVE_CAP_MS / (rolling - 1)));
  const durationMs = picked ? ROLL_PICKED_MS : ROLL_MS;
  useEffect(() => {
    if (roll.from == null) return;
    const n = roll.n;
    const id = setTimeout(
      () => setRoll((r) => (r.n === n ? { ...r, from: null } : r)),
      durationMs + (rolling > 0 ? (rolling - 1) * stepMs : 0) + 50,
    );
    return () => clearTimeout(id);
  }, [roll.from, roll.n, rolling, stepMs, durationMs]);
  let step = 0;
  return (
    <p
      translate="no"
      style={{ "--chars": text.length } as CSSProperties}
      className={cx(className, picked && "is-picked")}
    >
      {tokens ? (
        <span key={`roll-${roll.n}`} aria-label={text}>
          {tokens.map((tok, i) =>
            tok.kind === "same" ? (
              <span key={i}>{modelNodes(tok.text)}</span>
            ) : (
              <span
                key={i}
                className="type-roll"
                aria-hidden
                style={{ "--roll-delay": `${step++ * stepMs}ms` } as CSSProperties}
              >
                <span className="type-roll-old">{tok.old || "\u00a0"}</span>
                <span className="type-roll-new">{tok.now}</span>
              </span>
            ),
          )}
        </span>
      ) : (
        <span onMouseLeave={() => onHover(null)}>
          {typeTokenSpans(text, model).map((seg, i) => (
            <span
              key={i}
              className={cx(
                "seg-tok",
                activeSeg != null && (seg.id === activeSeg ? "seg-lit" : "seg-dim"),
              )}
              onMouseEnter={seg.id ? () => onHover(seg.id) : undefined}
            >
              {modelNodes(seg.text)}
            </span>
          ))}
        </span>
      )}
    </p>
  );
}

type DiffToken = { kind: "same"; text: string } | { kind: "roll"; old: string; now: string };

/** Splits a designation on its structural separators (family - current / Um - tap). */
function splitStructure(s: string): string[] | null {
  const slash = s.indexOf("/");
  if (slash < 0 || s.indexOf("/", slash + 1) >= 0) return null;
  const left = s.slice(0, slash);
  const right = s.slice(slash + 1);
  const lDash = left.lastIndexOf("-");
  const rDash = right.indexOf("-");
  if (lDash < 0 || rDash < 0) return [left, "/", right];
  return [left.slice(0, lDash), "-", left.slice(lDash + 1), "/", right.slice(0, rDash), "-", right.slice(rDash + 1)];
}

/** Diffs two designations, keeping matching structural segments anchored. */
function diffModel(from: string, to: string): DiffToken[] {
  const a = splitStructure(from);
  const b = splitStructure(to);
  if (a && b && a.length === b.length) {
    const out: DiffToken[] = [];
    for (let i = 0; i < a.length; i++) {
      if (a[i] === b[i]) {
        out.push({ kind: "same", text: b[i] });
      } else {
        out.push(...diffSegment(a[i], b[i]));
      }
    }
    return out;
  }
  return diffSegment(from, to);
}

/** The shared head and tail of one segment, and the changed middle char by char. */
function diffSegment(from: string, to: string): DiffToken[] {
  let head = 0;
  while (head < from.length && head < to.length && from[head] === to[head]) head++;
  let tail = 0;
  while (
    tail < from.length - head &&
    tail < to.length - head &&
    from[from.length - 1 - tail] === to[to.length - 1 - tail]
  )
    tail++;
  const oldMid = from.slice(head, from.length - tail);
  const newMid = to.slice(head, to.length - tail);
  const out: DiffToken[] = [];
  if (head > 0) out.push({ kind: "same", text: to.slice(0, head) });
  for (let i = 0; i < newMid.length; i++) {
    const now = newMid[i];
    const old = oldMid[i] ?? "";
    if (old === now) out.push({ kind: "same", text: now });
    else out.push({ kind: "roll", old, now });
  }
  if (tail > 0) out.push({ kind: "same", text: to.slice(to.length - tail) });
  return out;
}

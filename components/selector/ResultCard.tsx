"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import {
  ArrowsRightLeftIcon,
  ChevronDownIcon,
  ExclamationTriangleIcon,
  ShieldCheckIcon,
} from "@heroicons/react/24/outline";
import { TransformerSketch } from "@/components/TransformerPicker";
import { displayModel } from "@/lib/domesticModel";
import { useTypeNaming } from "@/lib/typeNaming";
import { showsMinimumLabel } from "@/lib/engine";
import { isOctc as formIsOctc, type FormState } from "@/lib/formState";
import { t, type Lang } from "@/lib/i18n";
import type { TapPoint } from "@/lib/transformer";
import { CopyButton } from "./CopyButton";
import { cx } from "./fields";
import { BasisTable, ModelSpec, TypeSegments, modelNodes } from "./resultParts";
import type { Selection } from "./useSelection";

/** Marks the link button as the one just copied. */

/** The result: type, its coded parts, cautions, loads, sketch, ratings, alternatives. */
export function ResultCard({
  lang,
  form,
  sel,
  cardRef,
  onTap,
  onPickModel,
  copiedModel,
  copyModel,
}: {
  lang: Lang;
  form: FormState;
  sel: Selection;
  cardRef: RefObject<HTMLElement | null>;
  onTap: (p: TapPoint) => void;
  /** Puts a type from 其他可选 on the card. */
  onPickModel: (model: string) => void;
  /** What shows 已复制 just now. */
  copiedModel: string | null;
  copyModel: (text: string) => void;
}) {
  const { input, kind, tapPoint, winding, windingRatedKv, hvKv, mvKv, currentMode } = form;
  const naming = useTypeNaming(lang);
  const {
    sized,
    calcFailed,
    primary,
    loose,
    alts,
    insuranceId,
    roomy,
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
  /** null: follow the default (open when a roomier type is offered). */
  const [altsPick, setAltsPick] = useState<boolean | null>(null);
  const altsOpen = altsPick ?? insuranceId != null;
  // On a wide screen spare window height goes to the sketch. The open list
  // adds its own height to the card, so it grows downward and its title
  // stays under the pointer instead of taking the sketch's room.
  const altsListRef = useRef<HTMLUListElement | null>(null);
  const [altsExtra, setAltsExtra] = useState(0);
  useLayoutEffect(() => {
    const el = altsListRef.current;
    if (!altsOpen || !el) {
      setAltsExtra(0);
      return;
    }
    const measure = () => setAltsExtra(el.offsetHeight);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [altsOpen, alts.length]);
  const setAltsOpen = (next: (open: boolean) => boolean) => setAltsPick(next(altsOpen));
  // Screen readers hear the type once typing settles, not on every keystroke.
  const [announced, setAnnounced] = useState("");
  useEffect(() => {
    const id = setTimeout(() => setAnnounced(liveText), 700);
    return () => clearTimeout(id);
  }, [liveText]);
  return (
    <>
      <section
        ref={cardRef}
        tabIndex={-1}
        aria-label={t(lang, "resultAria")}
        className="plate focus:outline-none"
        style={{ "--alts-extra": `${altsExtra}px` } as CSSProperties}
      >
        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {announced}
        </p>
        <div className={cx("px-5 pt-5 sm:px-8 sm:pt-8", primary ? "plate-hero" : "pb-5")}>
          {!primary ? (
            <div>
              <p
                className={cx(
                  "text-[0.9375rem] font-semibold",
                  sized || calcFailed ? "text-[var(--color-danger)]" : "text-[var(--color-ink)]",
                )}
              >
                {t(lang, emptyKey)}
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-[0.8125rem] leading-snug text-[var(--color-ink-2)]">
                {emptyNotes.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                <span className={cx("plate-badge", !showsMinimumLabel(loose) && "is-roomy")}>
                  {showsMinimumLabel(loose) ? null : (
                    <ShieldCheckIcon className="h-[15px] w-[15px]" strokeWidth={2} aria-hidden />
                  )}
                  {t(lang, showsMinimumLabel(loose) ? "recommended" : "allRound")}
                </span>
                <span className="no-print flex flex-wrap items-center gap-2">
                  <CopyButton
                    lang={lang}
                    labelled
                    copied={copiedModel === displayModel(primary.model, naming)}
                    onCopy={() => copyModel(displayModel(primary.model, naming))}
                  />
                </span>
              </div>
              <p
                key={primary.model}
                translate="no"
                className="plate-type plate-in mt-4 text-[clamp(1.375rem,6vw,1.875rem)] leading-[1.15] font-semibold tracking-[-0.025em] text-[var(--color-ink)] lg:text-[clamp(1.625rem,2.6vw,2.375rem)]"
              >
                {modelNodes(displayModel(primary.model, naming))}
              </p>
              <TypeSegments lang={lang} r={primary} shown={displayModel(primary.model, naming)} />
            </>
          )}
        </div>

        <div className="plate-body">
        <div className="plate-mid px-5 py-6 sm:px-8">
          <div className="plate-facts">
            <BasisTable
              lang={lang}
              duty={duty}
              dutyA={pickedDutyA ?? (currentMode === "capacity" ? derivedA : input.throughCurrentA)}
              stepV={pickedStepV}
              model={primary}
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

        {cautions.length > 0 ? (
          <ul className="caution-list">
            {cautions.map((c) => (
              <li key={c} className="flex gap-2">
                <ExclamationTriangleIcon
                  className="mt-px h-4 w-4 shrink-0 text-[var(--color-warn)]"
                  strokeWidth={1.75}
                  aria-hidden
                />
                <span>{c}</span>
              </li>
            ))}
          </ul>
        ) : null}

        {/* At the card's foot (2026-11-17 Eric). The card now moves with the
            page as one piece, so opening it adds height below and takes no
            room from the sketch. */}
        {primary && alts.length > 0 ? (
          <div className="plate-alts">
            <button
              type="button"
              onClick={() => setAltsOpen((o) => !o)}
              className="flex h-12 w-full items-center justify-between px-5 text-left text-[0.8125rem] font-medium text-[var(--color-ink-2)] hover:text-[var(--color-ink)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--color-accent)] sm:px-8"
              aria-expanded={altsOpen}
            >
              <span>{t(lang, "otherOpts", { n: alts.length })}</span>
              <ChevronDownIcon
                className={cx(
                  "h-4 w-4 shrink-0 text-[var(--color-muted)] transition-transform duration-200",
                  altsOpen && "rotate-180",
                )}
                aria-hidden
              />
            </button>
            <div
              className={cx(
                "alts-drop grid transition-[grid-template-rows,opacity] duration-200 ease-out",
                altsOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
              )}
            >
              <div className="min-h-0 overflow-hidden" {...(altsOpen ? {} : { inert: true })}>
                <ul
                  ref={altsListRef}
                  className="divide-y divide-[var(--color-rule)] border-t border-[var(--color-rule)]"
                >
                  {alts.map((r) => {
                    const shown = displayModel(r.model, naming);
                    const safe = roomy.has(r.model);
                    return (
                      <li key={r.model}>
                        <div className="alt-row flex items-center gap-1 pr-1.5 pl-3 sm:pr-[1.125rem] sm:pl-6 lg:pr-6">
                          <button
                            type="button"
                            onClick={() => onPickModel(r.model)}
                            title={t(lang, "useThisType")}
                            className="alt-pick flex min-h-12 min-w-0 flex-1 items-center gap-2.5 rounded-[8px] px-2 py-1.5 text-left focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]"
                          >
                            <ArrowsRightLeftIcon
                              className="alt-pick-icon h-4 w-4 shrink-0"
                              strokeWidth={1.75}
                              aria-hidden
                            />
                            <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2.5 gap-y-1">
                              <span translate="no" className="plate-type min-w-0 text-[0.9375rem] leading-snug text-[var(--color-ink)]">
                                {modelNodes(shown)}
                              </span>
                              {r.model === firstModel || safe ? (
                                <span
                                  className={cx(
                                    "shrink-0 text-[0.75rem] font-medium",
                                    safe ? "text-[var(--color-ok)]" : "text-[var(--color-muted)]",
                                  )}
                                >
                                  {t(lang, safe ? "allRound" : "recommended")}
                                </span>
                              ) : null}
                            </span>
                          </button>
                          <CopyButton
                            lang={lang}
                            small
                            copied={copiedModel === shown}
                            onCopy={() => copyModel(shown)}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div>
        ) : null}
        </div>
        <div className="plate-foot">
          <p>{t(lang, "disclaimer")}</p>
          <nav className="no-print" aria-label={t(lang, "navTerms")}>
            <Link href="/terms/">{t(lang, "navTerms")}</Link>
            <Link href="/privacy/">{t(lang, "navPrivacy")}</Link>
          </nav>
        </div>
      </section>
    </>
  );
}

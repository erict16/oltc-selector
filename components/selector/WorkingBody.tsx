"use client";

import { chain, tex } from "@/lib/workingMath";
import { useLayoutEffect, useMemo, useRef, type CSSProperties } from "react";
import type { Lang } from "@/lib/i18n";
import { WORKING_WORDS, stepName } from "@/lib/i18nWorking";
import type { FormulaStep } from "@/lib/working";
import { cx } from "./fields";

/**
 * Fits the chains to the column: one wider than a phone gets smaller letters
 * (by its longest indivisible term), one that breaks onto a second line more
 * room around it. All are read together, then all written: measured one by one
 * each forced its own layout, and the first opening dropped frames.
 */
function fit(list: HTMLElement) {
  const eqs = [...list.querySelectorAll<HTMLElement>(".wk-eq")].flatMap((el) => {
    const math = el.querySelector<HTMLElement>(".katex");
    return math ? [{ el, math, parts: [...math.querySelectorAll<HTMLElement>(".katex-html > .base")] }] : [];
  });
  for (const { math } of eqs) if (math.style.fontSize) math.style.removeProperty("font-size");
  const boxes = (parts: HTMLElement[]) => parts.map((b) => b.getBoundingClientRect());
  const read = eqs.map(({ el, math, parts }) => {
    const style = getComputedStyle(el);
    const room = el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const rects = boxes(parts);
    const widest = Math.max(0, ...rects.map((r) => r.width));
    const size = widest > room && room > 1 ? (parseFloat(getComputedStyle(math).fontSize) * (room - 1)) / widest : 0;
    return { rects, size };
  });
  eqs.forEach(({ math }, i) => {
    if (read[i]!.size) math.style.fontSize = read[i]!.size + "px";
  });
  const wrapped = eqs.map(({ parts }, i) => {
    const r = read[i]!.size ? boxes(parts) : read[i]!.rects;
    return r.length > 1 && r.some((x) => x.top >= r[0]!.bottom - 2);
  });
  eqs.forEach(({ el }, i) => el.classList.toggle("is-wrapped", wrapped[i]));
}

function tone(share: number | null): string {
  if (share == null) return "";
  return share > 1 ? "is-over" : share >= 0.95 ? "is-tight" : "";
}

export default function WorkingBody({ lang, steps }: { lang: Lang; steps: FormulaStep[] }) {
  const words = WORKING_WORDS[lang];
  const html = useMemo(
    () =>
      steps.map((s) => ({
        eq: s.lhs || s.equation ? tex(chain(s)) : null,
        rows: s.rows?.map((r) => ({
          left: tex(r.left),
          right: tex(r.right),
          share: r.share,
        })),
        syms: (s.syms ?? []).filter((x) => words.syms[x]).map((x) => ({ sym: tex(x), name: words.syms[x]! })),
      })),
    [steps, words],
  );
  const le = useMemo(() => tex("\\le"), []);
  const gt = useMemo(() => tex(">"), []);
  const listRef = useRef<HTMLOListElement | null>(null);
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    fit(list);
    let width = list.clientWidth;
    const again = () => fit(list);
    document.fonts?.addEventListener("loadingdone", again);
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => {
      if (list.clientWidth === width) return;
      width = list.clientWidth;
      again();
    });
    ro?.observe(list);
    return () => {
      ro?.disconnect();
      document.fonts?.removeEventListener("loadingdone", again);
    };
  }, [html]);
  return (
    <ol ref={listRef} className="wk-steps" translate="no">
      {steps.map((s, i) => {
        const h = html[i]!;
        return (
          <li key={s.id} className="wk-step" style={{ "--i": i } as CSSProperties}>
            <span className="wk-dot" aria-hidden>
              {i + 1}
            </span>
            <div className="wk-main">
              <p className="wk-name" translate="yes">
                {stepName(lang, s)}
              </p>
              {h.eq ? <div className="wk-eq" dangerouslySetInnerHTML={{ __html: h.eq }} /> : null}
              {h.rows ? (
                <div className="wk-check">
                  {h.rows.map((r, j) => (
                    <div key={j} className={cx("wk-check-row", tone(r.share))}>
                      <span dangerouslySetInnerHTML={{ __html: r.left }} />
                      <span className="wk-le" dangerouslySetInnerHTML={{ __html: r.share != null && r.share > 1 ? gt : le }} />
                      <span dangerouslySetInnerHTML={{ __html: r.right }} />
                      {r.share != null ? (
                        <span className="wk-share">
                          <span className="wk-share-bar" aria-hidden>
                            <i style={{ transform: `scaleX(${Math.min(1, r.share)})` }} />
                          </span>
                          <span className="num">{Math.round(r.share * 100)}%</span>
                        </span>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : null}
              {h.syms.length ? (
                <p className="wk-legend" translate="yes">
                  {h.syms.map((x) => (
                    <span key={x.name} className="wk-sym">
                      <span dangerouslySetInnerHTML={{ __html: x.sym }} />
                      {x.name}
                    </span>
                  ))}
                </p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

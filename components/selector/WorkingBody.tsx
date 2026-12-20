"use client";

import { chain, tex } from "@/lib/workingMath";
import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { Lang } from "@/lib/i18n";
import { WORKING_WORDS, stepName } from "@/lib/i18nWorking";
import type { FormulaStep } from "@/lib/working";
import { cx } from "./fields";

/** A chain that breaks onto a second line gets more room around it. */
function Eq({ html }: { html: string }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [wrapped, setWrapped] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => {
      // A variable-flux substitution can be wider than a whole phone.
      // Fit the longest indivisible term, leaving shorter chains at full size.
      const math = el.querySelector<HTMLElement>(".katex");
      if (!math || !el.clientWidth) return;
      const parts = [...math.querySelectorAll<HTMLElement>(".katex-html > .base")];
      const style = getComputedStyle(el);
      const room = el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      math.style.removeProperty("font-size");
      const widest = Math.max(0, ...parts.map((b) => b.getBoundingClientRect().width));
      if (widest > room && room > 1) {
        math.style.fontSize = parseFloat(getComputedStyle(math).fontSize) * (room - 1) / widest + "px";
      }
      const r = parts.map((b) => b.getBoundingClientRect());
      setWrapped(r.length > 1 && r.some((x) => x.top >= r[0]!.bottom - 2));
    };
    check();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(check);
    ro.observe(el);
    document.fonts?.addEventListener("loadingdone", check);
    return () => {
      ro.disconnect();
      document.fonts?.removeEventListener("loadingdone", check);
    };
  }, [html]);
  return <div ref={ref} className={cx("wk-eq", wrapped && "is-wrapped")} dangerouslySetInnerHTML={{ __html: html }} />;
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
  return (
    <ol className="wk-steps" translate="no">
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
              {h.eq ? <Eq html={h.eq} /> : null}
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

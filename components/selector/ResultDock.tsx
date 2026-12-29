"use client";

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { ArrowUpIcon, ShieldCheckIcon } from "@heroicons/react/24/outline";
import { displayModel } from "@/lib/domesticModel";
import { useTypeNaming } from "@/lib/typeNaming";
import { showsMinimumLabel } from "@/lib/engine";
import { t, type Lang } from "@/lib/i18n";
import { cx } from "./fields";
import { modelNodes } from "./resultParts";
import type { Selection } from "./useSelection";

/**
 * Phones: the current type rides along at the bottom while the form
 * scrolls; a tap goes back up to the result, which comes first.
 * A bar along the bottom edge (2026-12-12 Eric picked C of four): the tag in
 * words over the type, a round blue arrow on the right, no copy button.
 */
export function ResultDock({
  lang,
  sel,
  cardRef,
  onJump,
}: {
  lang: Lang;
  sel: Selection;
  /** Result card measured on narrow screens so toggling the dock never re-renders the whole page. */
  cardRef: RefObject<HTMLElement | null>;
  onJump: () => void;
}) {
  const { primary, loose, sized, calcFailed, emptyKey } = sel;
  const warning = [sel.checkPrompt, sel.earthPrompt].filter(Boolean).join(" · ");
  const naming = useTypeNaming(lang);
  const minimum = primary ? showsMinimumLabel(loose) : false;
  const barRef = useRef<HTMLDivElement>(null);
  // Phones: the dock hides while the full result card is on screen. The
  // result comes first, so it starts hidden: no bar rising and falling as
  // the page opens. Kept inside ResultDock so crossing the threshold never
  // re-renders SelectorApp, the form cards, or ResultCard mid-scroll.
  const [inView, setInView] = useState(true);
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    const card = cardRef.current;
    // Observe the card itself. Its pane stretches to the full page height.
    // Preserve the 15% / 120px cutoff without reading layout on each scroll.
    if (card && window.self === window.top && !card.closest(".is-embed") &&
        typeof IntersectionObserver !== "undefined" && typeof ResizeObserver !== "undefined") {
      let observer: IntersectionObserver | undefined;
      let threshold = 0;
      const sizes = new ResizeObserver(([entry]) => {
        const height = entry?.borderBoxSize?.[0]?.blockSize ?? card.offsetHeight;
        const next = Math.min(0.15, 120 / height);
        if (next === threshold) return;
        threshold = next;
        observer?.disconnect();
        observer = new IntersectionObserver((entries, source) => {
          if (source !== observer) return;
          const last = entries[entries.length - 1];
          if (last) setInView(last.intersectionRatio >= next);
        }, { threshold: next });
        observer.observe(card);
      });
      sizes.observe(card, { box: "border-box" });
      return () => {
        sizes.disconnect();
        observer?.disconnect();
      };
    }
    // DeepSeek Harness can report an offscreen intersection for a visible card.
    let frame = 0;
    const measure = () => {
      frame = 0;
      if (window.innerWidth >= 1024) {
        setInView(true);
        return;
      }
      const el = cardRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const seen = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0);
      setInView(seen >= Math.min(120, r.height * 0.15));
    };
    const schedule = (e?: Event) => {
      if (e?.target instanceof Element && e.target.closest(".ui-dmc__list")) return;
      if (window.innerWidth >= 1024) return;
      if (frame) return;
      frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", schedule, { passive: true, capture: true });
    window.addEventListener("resize", schedule, { passive: true });
    window.addEventListener("hashchange", schedule);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule, true);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("hashchange", schedule);
    };
  }, [cardRef]);
  // iOS 26 Safari sometimes draws a bottom-fixed bar below the visible
  // screen after the toolbar shrinks and grows (WebKit bug 312149), so it
  // looks cut off. Measure against the visible viewport and lift it by the
  // difference. While the keyboard is up the bar steps away instead.
  useEffect(() => {
    const vv = window.visualViewport;
    const bar = barRef.current;
    if (!vv || !bar) return;
    // Only when the visible viewport changes (the toolbar, the keyboard),
    // never on every scroll, and only a changed lift is written: the slide
    // stays a pure transform (2026-12-12 Eric: "动画又非常卡").
    let frame = 0;
    let lift = 0;
    const setLift = (px: number) => {
      if (px === lift) return;
      lift = px;
      bar.style.setProperty("--dock-lift", `${px}px`);
    };
    const fit = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        // Pinch zoom shrinks the visible viewport too: leave it alone then.
        if (vv.scale > 1.01) {
          setTyping(false);
          setLift(0);
          return;
        }
        const keyboard = window.innerHeight - vv.height > 150;
        setTyping(keyboard);
        if (keyboard) return;
        setLift(Math.max(0, Math.round(window.innerHeight - (vv.offsetTop + vv.height))));
      });
    };
    fit();
    vv.addEventListener("resize", fit);
    return () => {
      cancelAnimationFrame(frame);
      vv.removeEventListener("resize", fit);
    };
  }, []);
  const away = inView || typing;
  return (
    <div ref={barRef} className={cx("result-dock", away && "is-hidden")} {...(away ? { inert: true } : {})}>
      <button type="button" onClick={onJump} className="dock-fit">
        {primary ? (
          <>
            <span className={cx("dock-tag", warning ? "dock-warning" : !minimum && "is-roomy")}>
              {minimum ? null : <ShieldCheckIcon strokeWidth={2} aria-hidden />}
              {warning || t(lang, minimum ? "recommended" : "allRound")}
            </span>
            <span
              translate="no"
              style={{ "--chars": displayModel(primary.model, naming).length } as CSSProperties}
              className="dock-type plate-type"
            >
              {modelNodes(displayModel(primary.model, naming))}
            </span>
          </>
        ) : (
          <span className={cx("dock-empty", (sized || calcFailed || (emptyKey === "checkData" || emptyKey === "needMore")) && "is-error")}>{t(lang, emptyKey)}</span>
        )}
      </button>
      <button
        type="button"
        onClick={onJump}
        aria-label={t(lang, "showResult")}
        title={t(lang, "showResult")}
        className="dock-jump"
      >
        <ArrowUpIcon strokeWidth={2.2} aria-hidden />
      </button>
    </div>
  );
}

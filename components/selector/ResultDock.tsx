"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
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
  hidden,
  onJump,
}: {
  lang: Lang;
  sel: Selection;
  /** The full result card is on screen. */
  hidden: boolean;
  onJump: () => void;
}) {
  const { primary, loose, sized, calcFailed, emptyKey } = sel;
  const naming = useTypeNaming(lang);
  const minimum = primary ? showsMinimumLabel(loose) : false;
  const barRef = useRef<HTMLDivElement>(null);
  const [typing, setTyping] = useState(false);
  // iOS 26 Safari sometimes draws a bottom-fixed bar below the visible
  // screen after the toolbar shrinks and grows (WebKit bug 312149), so it
  // looks cut off. Measure against the visible viewport and lift it by the
  // difference. While the keyboard is up the bar steps away instead.
  useEffect(() => {
    const vv = window.visualViewport;
    const bar = barRef.current;
    if (!vv || !bar) return;
    let frame = 0;
    const fit = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        // Pinch zoom shrinks the visible viewport too: leave it alone then.
        if (vv.scale > 1.01) {
          setTyping(false);
          bar.style.setProperty("--dock-lift", "0px");
          return;
        }
        const keyboard = window.innerHeight - vv.height > 150;
        setTyping(keyboard);
        if (keyboard) return;
        const seen = vv.offsetTop + vv.height;
        const below = Math.round(window.innerHeight - seen);
        bar.style.setProperty("--dock-lift", `${Math.max(0, below)}px`);
      });
    };
    fit();
    vv.addEventListener("resize", fit);
    vv.addEventListener("scroll", fit);
    window.addEventListener("scroll", fit, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      vv.removeEventListener("resize", fit);
      vv.removeEventListener("scroll", fit);
      window.removeEventListener("scroll", fit);
    };
  }, []);
  const away = hidden || typing;
  return (
    <div ref={barRef} className={cx("result-dock", away && "is-hidden")} {...(away ? { inert: true } : {})}>
      <button type="button" onClick={onJump} className="dock-fit">
        {primary ? (
          <>
            <span className={cx("dock-tag", !minimum && "is-roomy")}>
              {minimum ? null : <ShieldCheckIcon strokeWidth={2} aria-hidden />}
              {t(lang, minimum ? "recommended" : "allRound")}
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
          <span className={cx("dock-empty", (sized || calcFailed) && "is-error")}>{t(lang, emptyKey)}</span>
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

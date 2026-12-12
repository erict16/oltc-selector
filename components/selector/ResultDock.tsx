"use client";

import type { CSSProperties } from "react";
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
  return (
    <div className={cx("result-dock", hidden && "is-hidden")} {...(hidden ? { inert: true } : {})}>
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

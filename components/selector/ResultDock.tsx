"use client";

import type { CSSProperties } from "react";
import { ArrowUpIcon, ShieldCheckIcon } from "@heroicons/react/24/outline";
import { displayModel } from "@/lib/domesticModel";
import { useTypeNaming } from "@/lib/typeNaming";
import { showsMinimumLabel } from "@/lib/engine";
import { t, type Lang } from "@/lib/i18n";
import { CopyButton } from "./CopyButton";
import { cx } from "./fields";
import { modelNodes } from "./resultParts";
import type { Selection } from "./useSelection";

/** Phones: the current type rides along at the bottom while the form scrolls; the arrow goes back up to the result, which comes first. */
export function ResultDock({
  lang,
  sel,
  hidden,
  copiedModel,
  copyModel,
  onJump,
}: {
  lang: Lang;
  sel: Selection;
  /** The full result card is on screen. */
  hidden: boolean;
  copiedModel: string | null;
  copyModel: (text: string) => void;
  onJump: () => void;
}) {
  const { primary, loose, sized, calcFailed, emptyKey } = sel;
  const naming = useTypeNaming(lang);
  return (
    <div className={cx("result-dock", hidden && "is-hidden")} {...(hidden ? { inert: true } : {})}>
      {/* One line (2026-12-12 Eric: the spacing read wrong on two): the type,
          its tag right after it, then the two icons. The whole type area
          goes up to the result, like the arrow. */}
      <button type="button" onClick={onJump} className="dock-fit flex min-w-0 flex-1 items-center text-left">
        {primary ? (
          <>
            <span
              translate="no"
              style={{ "--chars": displayModel(primary.model, naming).length } as CSSProperties}
              className="dock-type plate-type leading-snug font-semibold text-[var(--color-ink)]"
            >
              {modelNodes(displayModel(primary.model, naming))}
            </span>
            <span
              className={cx("plate-badge plate-badge-sm shrink-0", !showsMinimumLabel(loose) && "is-roomy dock-shield")}
              title={t(lang, showsMinimumLabel(loose) ? "recommended" : "allRound")}
            >
              {showsMinimumLabel(loose) ? (
                t(lang, "recommended")
              ) : (
                <>
                  <ShieldCheckIcon className="h-[15px] w-[15px]" strokeWidth={2} aria-hidden />
                  <span className="sr-only">{t(lang, "allRound")}</span>
                </>
              )}
            </span>
          </>
        ) : (
          <span
            className={cx(
              "truncate text-[0.875rem] font-medium",
              sized || calcFailed ? "text-[var(--color-danger)]" : "text-[var(--color-caption)]",
            )}
          >
            {t(lang, emptyKey)}
          </span>
        )}
      </button>
      {primary ? (
        <CopyButton
          lang={lang}
          touch
          copied={copiedModel === displayModel(primary.model, naming)}
          onCopy={() => copyModel(displayModel(primary.model, naming))}
        />
      ) : null}
      <button
        type="button"
        onClick={onJump}
        aria-label={t(lang, "showResult")}
        title={t(lang, "showResult")}
        className="dock-jump"
      >
        <ArrowUpIcon className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden />
      </button>
    </div>
  );
}

"use client";

import { CheckIcon, Square2StackIcon } from "@heroicons/react/24/outline";
import { t, type Lang } from "@/lib/i18n";
import { cx } from "./fields";

/**
 * Copy, then 已复制 for a moment. Both states stay in the button and cross
 * over (2026-12-12 Eric: "复制icon变成已复制要加过度动画"): the copy icon
 * shrinks out as the tick grows in, and the words widen in or swap with a
 * fade (`.copy-swap` in app/styles/result.ts).
 */
function SwapIcon({ copied, small }: { copied: boolean; small?: boolean }) {
  return (
    <span
      className={small ? "copy-swap-icon is-small" : "copy-swap-icon"}
      data-on={copied ? "" : undefined}
      aria-hidden
    >
      <Square2StackIcon
        className="copy-swap-idle"
        strokeWidth={small ? 1.75 : 1.6}
      />
      <CheckIcon className="copy-swap-done" strokeWidth={2} />
    </span>
  );
}

export function CopyButton({
  lang,
  copied,
  onCopy,
  small,
  touch,
  labelled,
}: {
  /** Framed button with the words beside the icon. */
  labelled?: boolean;
  lang: Lang;
  copied: boolean;
  onCopy: () => void;
  small?: boolean;
  /** 44 px target for the phone dock. */
  touch?: boolean;
}) {
  if (labelled) {
    return (
      <button
        type="button"
        onClick={onCopy}
        className={cx("copy-btn", copied && "is-done")}
      >
        <SwapIcon copied={copied} />
        <span className="copy-swap-words" aria-live="polite">
          <span data-on={copied ? undefined : ""} aria-hidden={copied || undefined}>
            {t(lang, "copyType")}
          </span>
          <span data-on={copied ? "" : undefined} aria-hidden={!copied || undefined}>
            {t(lang, "copied")}
          </span>
        </span>
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={onCopy}
      title={t(lang, "copyType")}
      aria-label={copied ? t(lang, "copied") : t(lang, "copyType")}
      className={cx(
        "copy-swap inline-flex shrink-0 items-center justify-center rounded-[6px] px-2",
        "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--color-accent)]",
        // The small one on a 其他可选 row reads at a glance (2026-12-12 Eric: "复制icon也加强一下").
        small
          ? "h-11 min-w-11 rounded-[8px] lg:h-9 lg:min-w-9"
          : touch
            ? ""
            : "h-9 min-w-9",
        copied
          ? "text-[var(--color-accent)]"
          : touch
            ? undefined
            : small
              ? // No grey block on a 其他可选 row: it ran into the row's edge. Same
                // ink, line and size as the row's swap arrows (2026-12-12 Eric).
                "text-[var(--icon-soft)] hover:text-[var(--color-ink)]"
              : "text-[var(--color-caption)] hover:bg-[var(--color-field)] hover:text-[var(--color-ink)]",
      )}
      data-on={copied ? "" : undefined}
    >
      <SwapIcon copied={copied} small={small} />
      {/* Always there so it can fade out too; the label says the state. */}
      <span className="copy-swap-tail" aria-hidden>
        {t(lang, "copied")}
      </span>
    </button>
  );
}

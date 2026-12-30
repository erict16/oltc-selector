"use client";

import { useEffect, useId, useState } from "react";
import { decimalDraft, pastedDecimal } from "@/lib/decimal";

export function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

/**
 * Text field for a decimal the person types. Keeps the draft (`1.`, `0,`)
 * so the dot is not eaten, and reads `,` as a decimal point.
 * The form used to rebuild the text from the number: 1.43 % became 143 %.
 */
export function DecimalInput({
  value,
  onValue,
  className,
  placeholder,
  groupedError,
  label,
  onKeyDown,
}: {
  onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>;
  label: string;
  value: number;
  onValue: (n: number) => void;
  className: string;
  placeholder?: string;
  /** A and V fields: "1.200" / "1,200" is a thousands mark, refused with this text. */
  groupedError?: string;
}) {
  const errorId = useId();
  const [draft, setDraft] = useState(value > 0 ? String(value) : "");
  const grouped = groupedError != null && /^[1-9]\d{0,2}(\.\d{3})+$/.test(draft);
  useEffect(() => {
    // Follow outside changes (preset picked) without clobbering `1.`.
    const held = grouped ? 0 : (decimalDraft(draft).value ?? 0);
    if (held !== value) setDraft(value > 0 ? String(value) : "");
    // Runs only when the outside value changes; the draft is read, not watched.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  // A minus sign, a letter: the box keeps what it had and says it took nothing.
  const [refused, setRefused] = useState(false);
  useEffect(() => {
    if (!refused) return;
    const id = setTimeout(() => setRefused(false), 700);
    return () => clearTimeout(id);
  }, [refused]);
  const take = (next: string, n: number | null) => {
    setDraft(next);
    // 2026-11-07: "1.200" A in tr/id/es/vi meant 1200, not 1.2.
    const isGrouped = groupedError != null && /^[1-9]\d{0,2}(\.\d{3})+$/.test(next);
    onValue(isGrouped ? 0 : (n ?? 0));
  };
  return (
    <>
      <input
        inputMode="decimal"
        className={className}
        onKeyDown={onKeyDown}
        aria-label={label}
        aria-invalid={grouped || refused || undefined}
        data-refused={refused || undefined}
        aria-describedby={grouped ? errorId : undefined}
        placeholder={placeholder}
        value={draft}
        onChange={(e) => {
          const d = decimalDraft(e.target.value);
          if (d.draft == null) return setRefused(true);
          take(d.draft, d.value);
        }}
        // Nothing is ever 0 here: a box left at 0 is an empty one, and looks it.
        onBlur={() => { if (!(value > 0) && !grouped) setDraft(""); }}
        // A pasted "25 MVA" keeps its number; typing a letter is still refused.
        onPaste={(e) => {
          const d = pastedDecimal(e.clipboardData.getData("text"));
          e.preventDefault();
          if (!d) return setRefused(true);
          take(d.draft, d.value);
        }}
      />
      {grouped ? (
        <span id={errorId} role="alert" className="block w-full pb-2 pl-2 text-[0.75rem] leading-snug text-[var(--color-danger)]">
          {groupedError}
        </span>
      ) : null}
    </>
  );
}

export function CardHead({
  title,
  right,
}: {
  title: string;
  right?: React.ReactNode;
}) {
  return (
    <div className="card-head">
      <h2 className="min-w-0 flex-1 text-[0.9375rem] leading-tight font-semibold text-[var(--color-ink)]">
        {title}
      </h2>
      {right}
    </div>
  );
}

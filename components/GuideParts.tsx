"use client";

import { CheckIcon, Square2StackIcon } from "@heroicons/react/24/outline";
import type { ReactNode } from "react";

export function GuideStep({
  n,
  title,
  body,
  children,
}: {
  n: number;
  title: string;
  body?: string;
  children: ReactNode;
}) {
  return (
    <li className="cli-step">
      <span className="cli-step-n" aria-hidden>
        {n}
      </span>
      <h2>{title}</h2>
      {body ? <p className="cli-step-b">{body}</p> : null}
      <div className="cli-step-show">{children}</div>
    </li>
  );
}

export type CopyProps = {
  copied: string | null;
  copyLabel: string;
  copiedLabel: string;
  onCopy: (id: string, text: string) => void;
};

export function CopyBtn({
  id,
  text,
  copied,
  copyLabel,
  copiedLabel,
  onCopy,
  small,
}: { id: string; text: string; small?: boolean } & CopyProps) {
  const is = copied === id;
  return (
    <button
      type="button"
      className={`cli-copy${is ? " is-copied" : ""}${small ? " is-small" : ""}`}
      onClick={() => onCopy(id, text)}
      aria-label={`${is ? copiedLabel : copyLabel}: ${text}`}
    >
      {is ? (
        <CheckIcon className="h-4 w-4" aria-hidden />
      ) : (
        <Square2StackIcon className="h-4 w-4" aria-hidden />
      )}
      <span aria-live="polite">{is ? copiedLabel : copyLabel}</span>
    </button>
  );
}

export function Cmd({
  id,
  label,
  command,
  copied,
  copyLabel,
  copiedLabel,
  onCopy,
}: {
  id: string;
  label?: string;
  command: string;
} & CopyProps) {
  const is = copied === id;
  return (
    <button
      type="button"
      className={`cli-cmd${is ? " is-copied" : ""}`}
      onClick={() => onCopy(id, command)}
      aria-label={`${copyLabel}: ${command}`}
    >
      {label ? <span className="cli-cmd-k">{label}</span> : null}
      <span className="cli-cmd-line">
        <span className="cli-cmd-ps" aria-hidden>
          $
        </span>
        <code>
          {command.split(" ").map((w, i) => (
            <span key={i} className="cli-word">
              {i ? " " : ""}
              {w}
            </span>
          ))}
        </code>
        <span className="cli-cmd-hint" aria-live="polite">
          {is ? (
            <CheckIcon className="h-4 w-4" aria-hidden />
          ) : (
            <Square2StackIcon className="h-4 w-4" aria-hidden />
          )}
          <span className="sr-only sm:not-sr-only">{is ? copiedLabel : copyLabel}</span>
        </span>
      </span>
    </button>
  );
}

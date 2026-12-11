"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CheckIcon, ChevronUpDownIcon } from "@heroicons/react/24/outline";
import { t, type Lang } from "@/lib/i18n";
import { DecimalInput } from "./fields";

const GAP = 6;
const EDGE = 12;
const MAX_HEIGHT = 352;

/**
 * A number typed straight into the box, its unit inside, and an arrow that
 * opens a short list of the usual values (2026-12-12 Eric: "A可以放进框里，
 * 同样做一个下拉菜单…不用太多"; the list button after the unit is gone).
 * The list looks and moves like the page's own menus (MenuSelect).
 */
export function NumberCombo({
  lang,
  value,
  onValue,
  options,
  unit,
  placeholder,
  groupedError,
}: {
  lang: Lang;
  value: number;
  /** fromList: picked in the list, not typed. */
  onValue: (n: number, fromList: boolean) => void;
  options: readonly number[];
  unit: string;
  placeholder?: string;
  groupedError?: string;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const boxRef = useRef<HTMLSpanElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const selected = options.indexOf(value);

  const show = () => {
    setActive(selected >= 0 ? selected : 0);
    setOpen(true);
  };
  const pick = (i: number) => {
    setOpen(false);
    const n = options[i];
    if (n != null && n !== value) onValue(n, true);
  };

  useLayoutEffect(() => {
    if (!open) return;
    const place = (e?: Event) => {
      const input = boxRef.current?.querySelector("input");
      const list = listRef.current;
      if (!input || !list || e?.target === list) return;
      const r = input.getBoundingClientRect();
      const below = window.innerHeight - r.bottom - GAP - EDGE;
      const above = r.top - GAP - EDGE;
      const want = Math.min(list.scrollHeight + 2, MAX_HEIGHT);
      const up = below < want && above > below;
      list.style.left = `${r.left}px`;
      list.style.minWidth = `${r.width}px`;
      list.style.maxHeight = `${Math.max(96, Math.min(MAX_HEIGHT, up ? above : below))}px`;
      list.style.top = up ? "" : `${r.bottom + GAP}px`;
      list.style.bottom = up ? `${window.innerHeight - r.top + GAP}px` : "";
      list.dataset.side = up ? "top" : "bottom";
    };
    place();
    const outside = (e: PointerEvent) => {
      const el = e.target as Node;
      if (!boxRef.current?.contains(el) && !listRef.current?.contains(el)) setOpen(false);
    };
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    document.addEventListener("pointerdown", outside);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
      document.removeEventListener("pointerdown", outside);
    };
  }, [open]);

  useEffect(() => {
    if (!open || active < 0) return;
    const list = listRef.current;
    const item = list?.children[active] as HTMLElement | undefined;
    if (!list || !item) return;
    const top = item.offsetTop - 5;
    const bottom = item.offsetTop + item.offsetHeight + 5;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
  }, [open, active]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const k = e.key;
    if (k === "ArrowDown" || k === "ArrowUp") {
      e.preventDefault();
      if (!open) show();
      else setActive((a) => Math.min(Math.max(a + (k === "ArrowDown" ? 1 : -1), 0), options.length - 1));
    } else if (open && k === "Enter") {
      e.preventDefault();
      pick(active);
    } else if (open && (k === "Escape" || k === "Tab")) {
      if (k === "Escape") e.preventDefault();
      setOpen(false);
    }
  };

  const optId = (i: number) => `${listId}-${i}`;
  return (
    <span ref={boxRef} className="combo" data-open={open || undefined}>
      <DecimalInput
        className="row-control combo-input"
        style={{ paddingRight: `calc(2.5rem + ${unit.length * 0.6}em)` }}
        value={value}
        placeholder={placeholder}
        groupedError={groupedError}
        onValue={(n) => onValue(n, false)}
        onKeyDown={onKeyDown}
        combo={{
          role: "combobox",
          "aria-expanded": open,
          "aria-controls": open ? listId : undefined,
          "aria-activedescendant": open && active >= 0 ? optId(active) : undefined,
          autoComplete: "off",
        }}
      />
      <span className="combo-end">
        <span className="combo-unit" aria-hidden>
          {unit}
        </span>
        <button
          type="button"
          className="combo-btn"
          tabIndex={-1}
          aria-label={t(lang, "pickFromList")}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            if (open) setOpen(false);
            else {
              show();
              boxRef.current?.querySelector("input")?.focus();
            }
          }}
        >
          <ChevronUpDownIcon className="h-4 w-4" strokeWidth={2} aria-hidden />
        </button>
      </span>
      {open ? (
        <ComboList
          refEl={listRef}
          id={listId}
          options={options}
          unit={unit}
          selected={selected}
          active={active}
          optId={optId}
          onActive={setActive}
          onPick={pick}
        />
      ) : null}
    </span>
  );
}

function ComboList({
  refEl,
  id,
  options,
  unit,
  selected,
  active,
  optId,
  onActive,
  onPick,
}: {
  refEl: React.RefObject<HTMLDivElement | null>;
  id: string;
  options: readonly number[];
  unit: string;
  selected: number;
  active: number;
  optId: (i: number) => string;
  onActive: (i: number) => void;
  onPick: (i: number) => void;
}) {
  return createPortal(
    <div
      ref={refEl}
      id={id}
      role="listbox"
      className="menu-list"
      onMouseDown={(e) => e.preventDefault()}
    >
      {options.map((n, i) => (
        <div
          key={n}
          id={optId(i)}
          role="option"
          className="menu-item"
          aria-selected={i === selected}
          data-active={i === active || undefined}
          onMouseMove={() => {
            if (i !== active) onActive(i);
          }}
          onClick={() => onPick(i)}
        >
          <span className="menu-value">
            {n} {unit}
          </span>
          {i === selected ? <CheckIcon className="menu-tick" strokeWidth={2.2} aria-hidden /> : null}
        </div>
      ))}
    </div>,
    document.body,
  );
}

"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CheckIcon, ChevronUpDownIcon } from "@heroicons/react/24/outline";
import { t, type Lang } from "@/lib/i18n";
import { WINDING_RATED_KV } from "@/lib/deriveUm";
import { DecimalInput, Field } from "./fields";
import { placeMenu, scrollToItem, useMenuPresence } from "./menuScroll";

/**
 * A number typed straight into the box, its unit inside, and an arrow that
 * opens a short list of the usual values (2026-12-12 Eric: "A可以放进框里，
 * 同样做一个下拉菜单…不用太多"; the list button after the unit is gone).
 * The list looks and moves like the page's own menus (MenuSelect).
 * The unit follows the number in the same ink, as "110 kV" in a menu does
 * (2026-12-12 Eric: "放在数字后面吧，深浅也对齐").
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
  // Clicked in, not typing: rest like the menus, with no ring (2026-12-12
  // Eric). The keyboard and typing still show it.
  const [quiet, setQuiet] = useState(false);
  // Typing in it: only then a caret and, on a phone, the keyboard. A tap
  // otherwise opens the list like any menu (2026-12-12 Eric: no caret).
  const [editing, setEditing] = useState(false);
  const pointer = useRef(false);
  const refocusing = useRef(false);
  const closedOnDown = useRef(false);
  const boxRef = useRef<HTMLSpanElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const optId = (i: number) => `${listId}-${i}`;
  const selected = options.indexOf(value);
  // What the box shows now, typed or not: the unit is drawn right after it.
  const [shown, setShown] = useState(value > 0 ? String(value) : "");
  // A new value from outside (a link, a menu pick) sets it from the value
  // itself: the input may not have redrawn yet, and reading it gave the old
  // number, so the unit sat on top of the new one. While typing, the input wins.
  useLayoutEffect(() => {
    const input = boxRef.current?.querySelector("input");
    if (input && input === document.activeElement) setShown(input.value);
    else setShown(value > 0 ? String(value) : "");
  }, [value]);

  const show = () => {
    setActive(selected >= 0 ? selected : value > 0 ? options.length : 0);
    setEditing(false);
    setOpen(true);
  };
  // 自定义, last in the list: into the field to type, its text picked so
  // typing replaces it. A phone user gets the keyboard (2026-12-12 Eric).
  const custom = () => {
    setOpen(false);
    setQuiet(false);
    setEditing(true);
    const input = boxRef.current?.querySelector("input");
    if (!input) return;
    // The keyboard comes for a field focused as one you type in.
    input.inputMode = "decimal";
    refocusing.current = true;
    input.blur();
    input.focus();
    refocusing.current = false;
    input.select();
  };
  const pick = (i: number, byMouse = false) => {
    if (i === options.length) return custom();
    setOpen(false);
    // A click rests the field like the other menus: no ring left behind
    // (2026-12-12 Eric). The keyboard keeps its place.
    if (byMouse) boxRef.current?.querySelector("input")?.blur();
    const n = options[i];
    if (n != null && n !== value) onValue(n, true);
  };

  useLayoutEffect(() => {
    if (!open) return;
    let frame = 0;
    const place = () => {
      frame = 0;
      const input = boxRef.current?.querySelector("input");
      const list = listRef.current;
      if (!input || !list) return;
      // Leave room for the adjacent winding while choosing a voltage.
      placeMenu(input, list, unit === "kV" ? 286 : undefined);
    };
    const onMove = (e?: Event) => {
      const list = listRef.current;
      if (e?.target instanceof Node && list?.contains(e.target)) return;
      if (frame) return;
      frame = requestAnimationFrame(place);
    };
    place();
    const outside = (e: PointerEvent) => {
      const el = e.target as Node;
      if (!boxRef.current?.contains(el) && !listRef.current?.contains(el)) {
        setOpen(false);
        boxRef.current?.querySelector("input")?.blur();
        // Clicking blank space or text inside the row's <label> closes here on
        // pointerdown, then the <label> forwards a synthetic click to the input
        // right after pointerup; remember it was just closed so it stays shut.
        if (boxRef.current?.closest("label")?.contains(el)) {
          closedOnDown.current = true;
          const reset = () => {
            window.removeEventListener("pointerup", reset, true);
            window.removeEventListener("pointercancel", reset, true);
            setTimeout(() => { closedOnDown.current = false; }, 0);
          };
          window.addEventListener("pointerup", reset, { capture: true });
          window.addEventListener("pointercancel", reset, { capture: true });
        }
      }
    };
    window.addEventListener("resize", onMove, { passive: true });
    window.addEventListener("scroll", onMove, { passive: true, capture: true });
    document.addEventListener("pointerdown", outside);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("resize", onMove);
      window.removeEventListener("scroll", onMove, true);
      document.removeEventListener("pointerdown", outside);
    };
  }, [open, unit]);

  // Centred as the list opens, then only nudged; before paint, so the list
  // never shows its top first and jumps (2026-12-21 Eric).
  const activeId = open && active >= 0 ? optId(active) : undefined;
  const opened = useRef(false);
  useLayoutEffect(() => {
    if (!open) {
      opened.current = false;
      return;
    }
    if (activeId) scrollToItem(listRef.current, activeId, !opened.current);
    opened.current = true;
  }, [open, activeId]);
  const { mounted, closing } = useMenuPresence(open);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const k = e.key;
    if (k === "ArrowDown" || k === "ArrowUp") {
      e.preventDefault();
      if (!open) show();
      else
        setActive((a) =>
          Math.min(
            Math.max(a + (k === "ArrowDown" ? 1 : -1), 0),
            options.length,
          ),
        );
    } else if (open && k === "Home") {
      e.preventDefault();
      setActive(0);
    } else if (open && k === "End") {
      e.preventDefault();
      setActive(options.length);
    } else if (open && k === "PageDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 8, options.length));
    } else if (open && k === "PageUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 8, 0));
    } else if (open && k === "Enter") {
      e.preventDefault();
      pick(active);
    } else if (open && (k === "Escape" || k === "Tab")) {
      if (k === "Escape") e.preventDefault();
      setOpen(false);
    }
  };

  // The row is a <label>: without preventDefault its click is passed on to
  // the input, whose own click closed the list this one had just opened
  // (2026-12-12 Eric: "最负分接电流有的时候点不开", a tap on the unit or past it).
  const toggleFromBox = (e: React.MouseEvent) => {
    e.preventDefault();
    const input = boxRef.current?.querySelector("input");
    if (open) {
      setOpen(false);
      input?.blur();
    } else {
      pointer.current = true;
      if (document.activeElement !== input) input?.focus();
      else setQuiet(true);
      show();
    }
  };

  return (
    <span
      ref={boxRef}
      className="combo"
      data-open={open || undefined}
      data-quiet={quiet || undefined}
      data-editing={editing || undefined}
      onPointerDown={() => {
        pointer.current = true;
      }}
      onFocus={() => {
        if (refocusing.current) return;
        setQuiet(pointer.current);
        pointer.current = false;
      }}
      onBlur={() => {
        if (refocusing.current) return;
        setQuiet(false);
        setEditing(false);
        pointer.current = false;
      }}
      onInput={(e) => {
        setQuiet(false);
        setEditing(true);
        setShown((e.target as HTMLInputElement).value);
        // Typing is its own answer: the list steps aside.
        setOpen(false);
      }}
    >
      <DecimalInput
        className="row-control combo-input"
        value={value}
        placeholder={placeholder}
        groupedError={groupedError}
        onValue={(n) => onValue(n, false)}
        onKeyDown={onKeyDown}
        combo={{
          role: "combobox",
          "aria-expanded": open,
          "aria-controls": open ? listId : undefined,
          "aria-activedescendant": activeId,
          autoComplete: "off",
          inputMode: editing ? "decimal" : "none",
          // A click opens the list, as on every other row; typing still works
          // (2026-12-12 Eric: "为啥…必须要点后面的那个小icon").
          // A second click closes it and lets go, as a menu does.
          onClick: (e) => {
            if (editing) return;
            if (closedOnDown.current) {
              closedOnDown.current = false;
              e.currentTarget.blur();
              return;
            }
            if (!open) show();
            else {
              setOpen(false);
              e.currentTarget.blur();
            }
          },
        }}
      />
      <span className="combo-mirror" aria-hidden>
        <span className="combo-ghost">{shown || placeholder || ""}</span>
        <span
          className={shown ? "combo-unit" : "combo-unit is-empty"}
          onMouseDown={(e) => e.preventDefault()}
          onClick={toggleFromBox}
        >
          {" "}
          {unit}
        </span>
        {/* Past the number, the box is a menu: the hand, and a click opens or
            closes the list. Only the number itself takes the text cursor
            (2026-12-12 Eric). */}
        <span
          className="combo-rest"
          onMouseDown={(e) => e.preventDefault()}
          onClick={toggleFromBox}
        />
      </span>
      <span className="combo-end">
        <button
          type="button"
          className="combo-btn"
          tabIndex={-1}
          aria-label={t(lang, "pickFromList")}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            const input = boxRef.current?.querySelector("input");
            if (open) {
              setOpen(false);
              input?.blur();
            } else {
              show();
              pointer.current = true;
              input?.focus();
            }
          }}
        >
          <ChevronUpDownIcon className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
        </button>
      </span>
      {mounted ? (
        <ComboList
          closing={closing}
          refEl={listRef}
          id={listId}
          options={options}
          unit={unit}
          selected={selected}
          active={active}
          optId={optId}
          onActive={setActive}
          customLabel={t(lang, "custom")}
          customOn={selected < 0 && value > 0}
          onPick={(i) => pick(i, true)}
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
  customLabel,
  customOn,
  closing,
}: {
  closing: boolean;
  customLabel: string;
  customOn: boolean;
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
      data-closing={closing || undefined}
      aria-hidden={closing || undefined}
      onMouseDown={(e) => e.preventDefault()}
    >
      <div className="menu-scroll" role="presentation">
      {options.map((n, i) => (
        <div
          key={n}
          id={optId(i)}
          role="option"
          className="menu-item"
          aria-selected={i === selected}
          data-active={(!closing && i === active) || undefined}
          onMouseMove={() => {
            if (!closing && i !== active) onActive(i);
          }}
          onClick={() => onPick(i)}
        >
          <span className="menu-value">
            {n} {unit}
          </span>
          {i === selected ? (
            <CheckIcon className="menu-tick" strokeWidth={2.2} aria-hidden />
          ) : null}
        </div>
      ))}
      </div>
      <div
        id={optId(options.length)}
        role="option"
        className="menu-item menu-item-custom"
        aria-selected={customOn}
        data-active={(!closing && active === options.length) || undefined}
        onMouseMove={() => {
          if (!closing && active !== options.length) onActive(options.length);
        }}
        onClick={() => onPick(options.length)}
      >
        <span className="menu-value">{customLabel}</span>
        {customOn ? (
          <CheckIcon className="menu-tick" strokeWidth={2.2} aria-hidden />
        ) : null}
      </div>
    </div>,
    document.body,
  );
}

/**
 * Rated voltage: the same field as capacity and current, a short list that
 * ends in 自定义 (2026-12-12 Eric: "这里也修一下", the typed box with its own
 * list button looked unlike every other row).
 */
export function KvField({
  lang,
  label,
  kvValue,
  onKv,
}: {
  lang: Lang;
  label: string;
  kvValue: number;
  onKv: (kv: number) => void;
}) {
  return (
    <Field label={label}>
      <NumberCombo
        lang={lang}
        value={kvValue}
        options={WINDING_RATED_KV}
        unit="kV"
        onValue={(kv) => onKv(kv)}
      />
    </Field>
  );
}

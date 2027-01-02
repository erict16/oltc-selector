"use client";

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ChevronDownIcon } from "@/components/icons";
import { DecimalInput } from "./fields";
import { DropdownMenu, type DropdownMenuItem } from "./DropdownMenu";
import { UnitSwitch } from "./UnitSwitch";

export function Row({ label, children, pair }: { label: string; children: ReactNode; pair?: boolean }) {
  return (
    <div className="form-row">
      <span className="form-label">{label}</span>
      <span className="form-value" data-pair={pair || undefined}>{children}</span>
    </div>
  );
}

/** Scrolls a menu's list to the row in force, on a whole row so that the first one is not cut through. */
function showChosen(root: Element | null) {
  const list = root?.querySelector<HTMLElement>(".ui-dmc__list");
  if (!list) return;
  const on = list.querySelector<HTMLElement>(':scope > [aria-checked="true"]');
  const want = on ? on.offsetTop - (list.clientHeight - on.offsetHeight) / 2 : 0;
  const first = [...list.querySelectorAll<HTMLElement>(":scope > [data-index]")].find((row) => row.offsetTop >= want);
  list.scrollTop = want > 0 && first ? first.offsetTop : 0;
}

/** A field that opens an affectUI menu. `set`: chosen by the user, not the program's default. */
export function PickMenu({ label, shown, set, items, columns, header, onOpen, onToggle }: {
  label: string; shown: string; set: boolean; items: DropdownMenuItem[];
  /** Short values side by side, this many in a line. */
  columns?: number;
  header?: (close: () => void) => ReactNode;
  /** Runs once the menu is open and has taken the focus. */
  onOpen?: (root: HTMLElement) => void;
  onToggle?: (open: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const [align, setAlign] = useState<"start" | "end">("start");
  const root = useRef<HTMLSpanElement>(null);
  // A menu is as wide as the column of fields, edge to edge with them (2026-12-29
  // Eric: 框没对齐), also from one of two in a line. Only words that would be cut widen it.
  const [width, setWidth] = useState<number>();
  const change = (next: boolean) => {
    const field = root.current?.getBoundingClientRect(), column = root.current?.closest(".form-value")?.getBoundingClientRect();
    if (next && field && column) {
      setAlign(field.left > column.left + 1 ? "end" : "start");
      setWidth(column.width);
    }
    setOpen(next);
  };
  useLayoutEffect(() => {
    if (!open || width == null) return;
    const cut = [...(root.current?.querySelectorAll<HTMLElement>(".ui-dmc__text") ?? [])].some((el) => el.scrollWidth > el.clientWidth + 1);
    if (cut) setWidth(undefined);
  }, [open, width]);
  // A long list opens on the value in force, before paint.
  useLayoutEffect(() => { if (open) showChosen(root.current); }, [open]);
  const opened = useRef(onOpen);
  opened.current = onOpen;
  useEffect(() => { if (open && root.current) opened.current?.(root.current); }, [open]);
  const toggled = useRef(onToggle);
  toggled.current = onToggle;
  useEffect(() => toggled.current?.(open), [open]);
  const close = () => {
    setOpen(false);
    root.current?.querySelector<HTMLElement>(".form-field")?.focus({ preventScroll: true });
  };
  return (
    <span ref={root} className="form-pick">
      <DropdownMenu open={open} onOpenChange={change} items={items} aria-label={label} align={align} width={width} columns={columns}
        className="form-anchor" menuClassName="form-menu" header={header?.(close)}
        trigger={({ triggerProps }) => (
          <button type="button" {...triggerProps} className="form-field" data-open={open || undefined} data-set={set || undefined}
            aria-label={`${label}: ${shown}`}>
            <span className="form-shown">{shown}</span>
            <ChevronDownIcon className="form-chevron" strokeWidth={1.8} aria-hidden />
          </button>
        )} />
    </span>
  );
}

/** One of a few choices. */
export function ChoiceMenu<T extends string>({ label, value, options, set, shown, columns, onPick }: {
  label: string; value: T; set: boolean; columns?: number;
  options: ReadonlyArray<{ value: T; label: string; /** A short figure at the right end of the line. */ shortcut?: string; disabled?: boolean; divider?: boolean }>;
  /** What the field reads when it is not the option's own name. */
  shown?: string;
  onPick: (v: T) => void;
}) {
  return (
    <PickMenu label={label} set={set} columns={columns} shown={shown ?? options.find((o) => o.value === value)?.label ?? value}
      items={options.map(({ value: v, ...o }) => ({ ...o, checked: v === value, onSelect: () => onPick(v) }))} />
  );
}

/** A number: typed at the top of its menu, or picked from the usual values under it. */
export function NumberMenu({ label, value, options, unit, prefix = "", set, onValue, groupedError, units, onUnit, onToggle, aside }: {
  label: string; value: number; options: readonly number[]; unit: string; prefix?: string; set: boolean;
  /** fromList: picked, not typed. */
  onValue: (n: number, fromList: boolean) => void;
  groupedError?: string;
  /** Units the number may be given in: the others stand beside it in the box, one click away. */
  units?: readonly string[]; onUnit?: (unit: string) => void;
  onToggle?: (open: boolean) => void;
  /** What a value of the list comes to, small at the right of its line. */
  aside?: (n: number) => string;
}) {
  // An MVA worked out from a current keeps eight decimals; three are enough to read.
  const text = (n: number) => `${prefix}${+n.toFixed(3)}${unit ? ` ${unit}` : ""}`;
  const items: DropdownMenuItem[] = options.map((n) => ({ label: text(n), shortcut: aside?.(n), checked: n === value, onSelect: () => onValue(n, true) }));
  const box = (root: Element | null) => root?.querySelector<HTMLInputElement>(".form-type input") ?? null;
  // Another unit: its number and its list come in from the side the key went to,
  // and the converted number is ready to be typed over.
  const root = useRef<HTMLSpanElement>(null);
  const was = useRef(unit);
  useLayoutEffect(() => {
    const from = was.current;
    if (from === unit) return;
    was.current = unit;
    const input = box(root.current);
    showChosen(root.current);
    if (input && units && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const side = units.indexOf(unit) > units.indexOf(from) ? 1 : -1;
      const come = [{ opacity: 0, transform: `translateX(${side * 14}px)` }, { opacity: 1, transform: "none" }];
      const how = { duration: 280, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };
      for (const el of [input, ...root.current!.querySelectorAll(".ui-dmc__list > [data-index]")]) el.animate(come, how);
    }
    if (input && matchMedia("(pointer: fine)").matches) { input.focus({ preventScroll: true }); input.select(); }
  }, [unit, units]);
  const onKeys = (e: KeyboardEvent<HTMLElement>) => {
    if (e.target instanceof HTMLInputElement || !/^[\d.,]$/.test(e.key) || e.ctrlKey || e.metaKey || e.altKey) return;
    // A digit typed over the list goes into the box, not to the list's own search.
    const input = box(e.currentTarget);
    if (!input) return;
    e.stopPropagation();
    input.focus();
    input.select();
  };
  return (
    <span ref={root} className="form-pick" onKeyDownCapture={onKeys}>
      <PickMenu label={label} set={set} shown={value > 0 ? text(value) : "—"} items={items} onToggle={onToggle}
        // A phone keeps its keyboard down until the box is tapped.
        onOpen={(root) => { if (matchMedia("(pointer: fine)").matches) { const i = box(root); i?.focus({ preventScroll: true }); i?.select(); } }}
        header={(close) => (
          <div className="form-type">
            {prefix ? <span>{prefix}</span> : null}
            <DecimalInput key={unit} className="form-type-in" label={`${label} ${unit}`.trim()} unit={unit} value={value} groupedError={groupedError}
              onValue={(n) => onValue(n, false)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === "Escape") { e.preventDefault(); close(); }
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  const list = e.currentTarget.closest(".ui-dmc__panel")?.querySelector(".ui-dmc__list");
                  (list?.querySelector<HTMLElement>('[aria-checked="true"]') ?? list?.querySelector<HTMLElement>("[data-index]"))?.focus();
                }
              }} />
            {units ? (
              <UnitSwitch units={units} unit={unit} onUnit={onUnit} />
            ) : unit ? <span>{unit}</span> : null}
          </div>
        )} />
    </span>
  );
}

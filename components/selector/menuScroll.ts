import { useEffect, useState, type CSSProperties } from "react";

/**
 * A menu list is a frame (`.menu-list`) holding the scrolling rows
 * (`.menu-scroll`) and, outside them, the pinned 自定义. The rows can never
 * show past it: a sticky row inside the scroll let a sliver of the numbers
 * leak above it while scrolling (2026-12-15 Eric).
 */

/** Height the whole list wants: frame and pinned row, plus every row. */
export function fullHeight(list: HTMLElement): number {
  const rows = list.querySelector<HTMLElement>(".menu-scroll");
  if (!rows) return list.scrollHeight;
  return list.scrollHeight - rows.clientHeight + rows.scrollHeight;
}

/**
 * Bring the option with this id into the rows' own scroll. `center` puts it
 * in the middle, for the moment the list opens. Call it before paint
 * (useLayoutEffect): run after paint, the list showed its top for a frame
 * and then jumped to the value (2026-12-21 Eric: 点开会跳一下卡顿一下).
 */
export function scrollToItem(list: HTMLElement | null, id: string, center = false) {
  const rows = list?.querySelector<HTMLElement>(".menu-scroll");
  const item = list?.ownerDocument.getElementById(id);
  if (!rows || !item || !rows.contains(item)) return;
  const top = item.offsetTop - rows.offsetTop - 4;
  if (center) {
    rows.scrollTop = Math.max(0, top + 4 + item.offsetHeight / 2 - rows.clientHeight / 2);
    return;
  }
  const bottom = top + item.offsetHeight + 8;
  if (top < rows.scrollTop) rows.scrollTop = top;
  else if (bottom > rows.scrollTop + rows.clientHeight)
    rows.scrollTop = bottom - rows.clientHeight;
}

/** How long a closing list stays on screen to fold away (CSS: menu-list-out). */
export const MENU_OUT_MS = 140;

/**
 * Keeps a list drawn for a moment after it closes, so it can fold away
 * instead of vanishing. `closing` marks those last frames.
 */
export function useMenuPresence(open: boolean) {
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);
  useEffect(() => {
    if (open || !mounted) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => setMounted(false), reduce ? 0 : MENU_OUT_MS);
    return () => window.clearTimeout(timer);
  }, [open, mounted]);
  return { mounted: mounted || open, closing: mounted && !open };
}

/** Rows come in from the current value outward, a step of 14 ms per row. */
export function rowDelay(i: number, from: number): CSSProperties {
  const d = Math.min(Math.abs(i - Math.max(from, 0)), 8);
  return { "--menu-row-delay": `${d * 14}ms` } as CSSProperties;
}

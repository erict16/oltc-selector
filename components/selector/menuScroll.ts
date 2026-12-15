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

/** Bring the option with this id into the rows' own scroll. */
export function scrollToItem(list: HTMLElement | null, id: string) {
  const rows = list?.querySelector<HTMLElement>(".menu-scroll");
  const item = list?.ownerDocument.getElementById(id);
  if (!rows || !item || !rows.contains(item)) return;
  const top = item.offsetTop - rows.offsetTop - 4;
  const bottom = top + item.offsetHeight + 8;
  if (top < rows.scrollTop) rows.scrollTop = top;
  else if (bottom > rows.scrollTop + rows.clientHeight)
    rows.scrollTop = bottom - rows.clientHeight;
}

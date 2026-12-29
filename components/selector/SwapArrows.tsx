/**
 * Heroicons 24/outline arrows-right-left (MIT, © Tailwind Labs, Inc.), as in 3.6.2
 * (2026-12-30 Eric: 换回上个版本的), its one path split in two so each
 * arrow can move on its own: on a 其他可选 hover the top one reaches right and
 * the bottom one left (2026-12-12 Eric). The geometry is Heroicons' own.
 *
 * Each arrow is its own <svg>, stacked, so each can sit on a layer of its
 * own (app/styles/result.ts): Safari moved the whole row to a new layer for the
 * length of the hover when a path inside one svg moved, and redrew the
 * row's text, which read as the whole row jumping (2026-12-12 Eric).
 */
export function SwapArrows({
  className,
  strokeWidth = 1.5,
}: {
  className?: string;
  strokeWidth?: number;
}) {
  const arrow = (cls: string, d: string) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={strokeWidth}
      stroke="currentColor"
      className={cls}
      style={{ overflow: "visible" }}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d={d} />
    </svg>
  );
  return (
    <span className={`swap-arrows ${className ?? ""}`} aria-hidden>
      {arrow("swap-r", "M16.5 3 21 7.5m0 0L16.5 12M21 7.5H7.5")}
      {arrow("swap-l", "M7.5 21 3 16.5m0 0L7.5 12M3 16.5h13.5")}
    </span>
  );
}

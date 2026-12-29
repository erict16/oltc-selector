/**
 * Lucide's arrow-right-left, its paths in two groups so each
 * arrow can move on its own: on a 其他可选 hover the top one reaches right and
 * the bottom one left (2026-12-12 Eric). The geometry is Lucide's own.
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
      {arrow("swap-r", "m16 3 4 4-4 4M20 7H4")}
      {arrow("swap-l", "m8 21-4-4 4-4M4 17h16")}
    </span>
  );
}

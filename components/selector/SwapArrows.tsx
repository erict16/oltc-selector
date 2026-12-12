/**
 * Heroicons 24/outline arrows-right-left, its one path split in two so each
 * arrow can move on its own: on a 其他可选 hover the top one reaches right and
 * the bottom one left (2026-12-12 Eric). The geometry is Heroicons' own.
 */
export function SwapArrows({
  className,
  strokeWidth = 1.5,
}: {
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={strokeWidth}
      stroke="currentColor"
      className={className}
      aria-hidden
      style={{ overflow: "visible" }}
    >
      <path
        className="swap-r"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M16.5 3 21 7.5m0 0L16.5 12M21 7.5H7.5"
      />
      <path
        className="swap-l"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M7.5 21 3 16.5m0 0L7.5 12M3 16.5h13.5"
      />
    </svg>
  );
}

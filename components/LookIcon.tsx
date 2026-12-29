import type { Look } from "@/lib/theme";

/**
 * The art styles' menu icons (2026-12-29 Eric: open-source ones to match):
 * brush, triangle-square-circle, palette and fish from Tabler Icons, MIT,
 * paths as published (public/looks/README.md).
 */
const LINES: Record<Look, string[]> = {
  ink: ["M3 21v-4a4 4 0 1 1 4 4h-4", "M21 3a16 16 0 0 0 -12.8 10.2", "M21 3a16 16 0 0 1 -10.2 12.8", "M10.6 9a9 9 0 0 1 4.4 4.4"],
  bauhaus: ["M12 3l-4 7h8l-4 -7", "M14 17a3 3 0 1 0 6 0a3 3 0 1 0 -6 0", "M4 15a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1l0 -4"],
  gogh: ["M12 21a9 9 0 0 1 0 -18c4.97 0 9 3.582 9 8c0 1.06 -.474 2.078 -1.318 2.828c-.844 .75 -1.989 1.172 -3.182 1.172h-2.5a2 2 0 0 0 -1 3.75a1.3 1.3 0 0 1 -1 2.25", "M7.5 10.5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0", "M11.5 7.5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0", "M15.5 10.5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"],
  pixel: ["M16.69 7.44a6.973 6.973 0 0 0 -1.69 4.56c0 1.747 .64 3.345 1.699 4.571", "M2 9.504c7.715 8.647 14.75 10.265 20 2.498c-5.25 -7.761 -12.285 -6.142 -20 2.504", "M18 11v.01", "M11.5 10.5c-.667 1 -.667 2 0 3"],
};

export function LookIcon({ look, className }: { look: Look; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {LINES[look].map((d) => <path key={d} d={d} />)}
    </svg>
  );
}
